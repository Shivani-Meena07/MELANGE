"""Wire types for one site and one simulation instant."""

from typing import Annotated, Literal

from pydantic import (AwareDatetime, BaseModel, BeforeValidator, ConfigDict, Field,
                      StrictBool, StrictFloat, StrictInt)

from src.threat_engine.schemas import ThreatKind
from src.threat_engine.presentation import DEFAULT_REFERENCE_M


def _timestamp(value):
    if not isinstance(value, str) or "T" not in value:
        raise ValueError("Supply an ISO 8601 timestamp with UTC offset")
    return value


Timestamp = Annotated[AwareDatetime, BeforeValidator(_timestamp)]
Identifier = Annotated[str, Field(pattern=r"^\S+$")]
Count = Annotated[StrictInt, Field(ge=0)]
Minutes = Annotated[StrictInt, Field(gt=0)]
Quantity = Annotated[StrictFloat, Field(ge=0)]
Percent = Annotated[StrictFloat, Field(ge=0, le=100)]
Fraction = Annotated[StrictFloat, Field(ge=0, le=1)]
Boundary = Annotated[StrictInt, Field(ge=1, le=100)]
Thresholds = tuple[Boundary, Boundary, Boundary]


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)


class Regional(Input):
    region_id: Identifier | None = None


class Weather(Regional):
    observed_at: Timestamp
    wind_speed_kmh: Annotated[Quantity, Field(le=150)]
    dust_density_pct: Percent
    visibility_m: Annotated[Quantity, Field(le=2000)]


class Signal(Regional):
    observed_at: Timestamp
    seismic_index: Percent
    vibration_index: Percent
    extraction_intensity_pct: Percent


class Operation(Regional):
    operation_id: Identifier
    site_id: Identifier | None = None
    active: StrictBool | None = None
    personnel_count: Count | None = None
    active_harvester_count: Count | None = None
    extraction_tonnes_per_hour: Quantity | None = None
    personnel_ids: frozenset[Identifier] | None = None
    harvester_ids: frozenset[Identifier] | None = None


class ShieldInput(Input):
    site_id: Identifier | None = None
    shield_id: Identifier
    active: StrictBool
    available: StrictBool
    integrity_pct: Percent
    energy_capacity_kwh: Quantity
    remaining_kwh: Quantity
    rated_strength: Quantity
    power_kw: Annotated[StrictFloat, Field(gt=0)]
    coverage_pct: Percent
    supported: frozenset[ThreatKind] = frozenset({ThreatKind.SANDSTORM})


class Destination(Input):
    site_id: Identifier
    suitable: StrictBool
    available: StrictBool


class StormSettings(Input):
    weights: tuple[Fraction, Fraction, Fraction, Fraction] | None = None
    thresholds: Thresholds | None = None


class Factors(Input):
    seismic: Fraction
    vibration: Fraction
    extraction: Fraction
    exposure: Fraction
    trend: Fraction


class WormSettings(Input):
    weights: Factors | None = None
    thresholds: Thresholds | None = None
    horizon_minutes: Annotated[StrictInt, Field(ge=15, le=240, multiple_of=15)] | None = None


class LoadSettings(Input):
    wind_reference_kmh: Annotated[StrictFloat, Field(gt=0)] | None = None
    wind_weight: Fraction | None = None


class Disruption(Input):
    storm_fraction: Fraction | None = None
    worm_fraction: Fraction | None = None


class Simulation(Input):
    region_id: Identifier
    site_id: Identifier
    as_of: Timestamp
    weather: list[Weather] = Field(min_length=1)
    signals: list[Signal] = Field(min_length=1)
    operations: list[Operation] | None = None
    shield: ShieldInput | None = None
    destination: Destination | None = None
    storm_minutes: Minutes | None = None
    worm_minutes: Minutes | None = None
    storm_settings: StormSettings = Field(default_factory=StormSettings)
    worm_settings: WormSettings = Field(default_factory=WormSettings)
    load_settings: LoadSettings = Field(default_factory=LoadSettings)
    disruption: Disruption = Field(default_factory=Disruption)


class RegionalSimulation(Input):
    sites: list[Simulation] = Field(min_length=1)


class DashboardInput(RegionalSimulation):
    selected_site_id: Identifier | None = None
    selected_region_id: Identifier | None = None
    visibility_reference_m: Annotated[StrictFloat, Field(gt=0)] = DEFAULT_REFERENCE_M
    known_map_site_ids: frozenset[Identifier] = frozenset()


class MapDemoInput(Input):
    site_ids_by_region: dict[Identifier, Identifier]


class DashboardResult(BaseModel):
    status: Literal["success"] = "success"
    saved_to_database: Literal[False] = False
    data_source: Literal["request_payload", "fictional_simulation"]
    label: str | None = None
    dashboard: dict[str, object]
    map: dict[str, object]


class Scenario(BaseModel):
    id: str
    name: str
    description: str


class Catalog(BaseModel):
    label: str
    scenarios: list[Scenario]


class Result(BaseModel):
    status: Literal["success"] = "success"
    saved_to_database: Literal[False] = False
    data_source: Literal["request_payload", "fictional_simulation"]
    scenario_id: str | None = None
    label: str | None = None
    assessment: dict[str, object]
