"""Non-persistent threat simulations. No shared app or database imports."""

from dataclasses import replace

from fastapi import APIRouter, HTTPException, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.routing import APIRoute

from src.threat_engine import demo, presentation, regional, service

from .adapters import snapshot
from .models import (Catalog, DashboardInput, DashboardResult, MapDemoInput,
                     RegionalSimulation, Result, Scenario, Simulation)


class SimulationRoute(APIRoute):
    def get_route_handler(self):
        handler = super().get_route_handler()

        async def validated(request: Request):
            try:
                return await handler(request)
            except RequestValidationError as exc:
                # Raw inputs can include NaN/Infinity, which cannot be echoed in JSON.
                errors = [{key: error[key] for key in ("loc", "msg", "type")}
                          for error in exc.errors()]
                raise HTTPException(422, detail=errors) from exc

        return validated


router = APIRouter(prefix="/api/threats", tags=["Threat Intelligence"], route_class=SimulationRoute)

_DETAILS = {
    "normal": ("Normal extraction", "Low environmental signals during active extraction."),
    "approaching": ("Approaching sandstorm", "Wind and dust rise as visibility declines."),
    "protected": ("Shielded storm", "Severe storm with sufficient shield energy."),
    "depleted": ("Energy-limited storm", "Severe storm with only 4 kWh remaining."),
    "worm": ("Critical sandworm threat", "Elevated seismic activity and machinery vibration."),
    "simultaneous": ("Simultaneous threats", "Severe storm and elevated sandworm signals together."),
    "missing": ("Missing operational data", "Severe weather with unknown operational inventory."),
}


@router.post("/simulate", response_model=Result)
def simulate(payload: Simulation):
    """Assess one synchronized site snapshot without saving it or executing actions."""
    try:
        assessment = service.to_data(service.assess(snapshot(payload)))
    except ValueError as exc:
        raise HTTPException(422, detail=str(exc)) from exc
    except OverflowError as exc:
        raise HTTPException(422, detail="Simulation value outside supported range") from exc
    return Result(data_source="request_payload", assessment=assessment)


@router.get("/scenarios", response_model=Catalog)
def scenarios():
    """List the fictional Phase 8 demonstrations."""
    return Catalog(label=demo.LABEL, scenarios=[
        Scenario(id=name, name=_DETAILS[name][0], description=_DETAILS[name][1])
        for name in demo.SCENARIOS
    ])


@router.get("/scenarios/{scenario_id}", response_model=Result,
            responses={404: {"description": "Unknown demonstration scenario"}})
def scenario(scenario_id: str):
    """Calculate a named fictional scenario using the existing simulation service."""
    if scenario_id not in demo.SCENARIOS:
        raise HTTPException(404, detail="Unknown threat scenario")
    result = demo.run(scenario_id)
    return Result(data_source="fictional_simulation", scenario_id=scenario_id,
                  label=result["label"], assessment=service.to_data(result["assessment"]))


@router.post("/regions/simulate", response_model=Result)
def simulate_regions(payload: RegionalSimulation):
    """Evaluate distinct sites at one common simulation instant."""
    try:
        result = regional.assess(snapshot(site) for site in payload.sites)
        return Result(data_source="request_payload", assessment=service.to_data(result))
    except ValueError as exc:
        raise HTTPException(422, detail=str(exc)) from exc
    except OverflowError as exc:
        raise HTTPException(422, detail="Simulation value outside supported range") from exc


@router.get("/regions/demo", response_model=Result)
def regional_demo():
    """Run five fictional regional scenarios using provisional site IDs."""
    result = regional.assess(demo.regional_snapshots())
    return Result(data_source="fictional_simulation", scenario_id="five-regions",
                  label=demo.REGIONAL_LABEL, assessment=service.to_data(result))


def _dashboard(sites, source, label=None, **options):
    try:
        batch = regional.assess(sites)
        return DashboardResult(data_source=source, label=label, **presentation.project(batch, **options))
    except ValueError as exc:
        raise HTTPException(422, detail=str(exc)) from exc
    except OverflowError as exc:
        raise HTTPException(422, detail="Simulation value outside supported range") from exc


@router.get("/dashboard/demo", response_model=DashboardResult)
def dashboard_demo(selected_site_id: str | None = None, selected_region_id: str | None = None,
                   visibility_reference_m: float = Query(presentation.DEFAULT_REFERENCE_M, gt=0, allow_inf_nan=False)):
    """Project the fictional five-region snapshot without assuming any map associations."""
    return _dashboard(demo.regional_snapshots(), "fictional_simulation", demo.REGIONAL_LABEL,
                      selected_site_id=selected_site_id, selected_region_id=selected_region_id,
                      visibility_reference_m=visibility_reference_m)


def _mapped_demo_snapshots(site_ids_by_region):
    sites = demo.regional_snapshots()
    expected_regions = {site.region_id for site in sites}
    if set(site_ids_by_region) != expected_regions:
        raise ValueError("Supply one map site ID for every demonstration region")

    site_ids = tuple(site_ids_by_region.values())
    if len(set(site_ids)) != len(site_ids):
        raise ValueError("Map site IDs must be unique")

    mapped = []
    for site in sites:
        site_id = site_ids_by_region[site.region_id]
        operations = tuple(
            replace(operation, site_id=site_id)
            for operation in (site.operations or ())
        )
        device = site.device
        if device is not None:
            device = replace(device, spec=replace(device.spec, site_id=site_id))
        mapped.append(replace(site, site_id=site_id, operations=operations, device=device))
    return tuple(mapped)


@router.post("/map/demo", response_model=DashboardResult)
def map_demo(payload: MapDemoInput):
    """Run fictional regional inputs against exact IDs supplied by the frontend map."""
    try:
        sites = _mapped_demo_snapshots(payload.site_ids_by_region)
    except ValueError as exc:
        raise HTTPException(422, detail=str(exc)) from exc
    label = (
        f"{demo.LABEL} Regional measurements are synthetic; map site IDs are supplied "
        "by the frontend. Coordinates remain owned by the map."
    )
    return _dashboard(sites, "fictional_simulation", label,
                      known_map_site_ids=payload.site_ids_by_region.values())


@router.post("/dashboard", response_model=DashboardResult)
def dashboard(payload: DashboardInput):
    """Run one regional assessment and project the selected site and all map risk updates."""
    return _dashboard((snapshot(s) for s in payload.sites), "request_payload",
                      selected_site_id=payload.selected_site_id, selected_region_id=payload.selected_region_id,
                      visibility_reference_m=payload.visibility_reference_m,
                      known_map_site_ids=payload.known_map_site_ids)
