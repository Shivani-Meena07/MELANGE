"""Non-persistent threat simulations. No shared app or database imports."""

from fastapi import APIRouter, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.routing import APIRoute

from src.threat_engine import demo, regional, service

from .adapters import snapshot
from .models import Catalog, RegionalSimulation, Result, Scenario, Simulation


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
