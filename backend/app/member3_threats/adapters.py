"""Translate HTTP input without duplicating engine calculations."""

from src.threat_engine import impact, response, sandstorm, sandworm, service, shield
from src.threat_engine.schemas import EnvironmentalReading, ShieldSpecification

from .models import Simulation


def snapshot(data: Simulation) -> service.Snapshot:
    def regional(row):
        fields = row.model_dump()
        if fields["region_id"] is None:
            fields["region_id"] = data.region_id
        return fields

    operations = None
    if data.operations is not None:
        rows = []
        for op in data.operations:
            fields = regional(op)
            fields["site_id"] = op.site_id or data.site_id
            rows.append(impact.Exposure(**fields))
        operations = tuple(rows)

    device = None
    if data.shield is not None:
        item = data.shield
        spec = ShieldSpecification(
            shield_id=item.shield_id, site_id=item.site_id or data.site_id,
            integrity_pct=item.integrity_pct, energy_capacity_kwh=item.energy_capacity_kwh,
            active=item.active)
        device = shield.Shield(
            spec=spec, available=item.available, rated_strength=item.rated_strength,
            remaining_kwh=item.remaining_kwh, power_kw=item.power_kw,
            coverage_pct=item.coverage_pct, supported=item.supported)

    worm = data.worm_settings.model_dump(exclude_none=True)
    if "weights" in worm:
        worm["weights"] = sandworm.Factors(**worm["weights"])
    return service.Snapshot(
        site_id=data.site_id, region_id=data.region_id, as_of=data.as_of,
        weather=tuple(EnvironmentalReading(**regional(row)) for row in data.weather),
        signals=tuple(sandworm.Observation(**regional(row)) for row in data.signals),
        operations=operations, device=device,
        storm_minutes=data.storm_minutes, worm_minutes=data.worm_minutes,
        destination=response.Destination(**data.destination.model_dump()) if data.destination else None,
        storm_settings=sandstorm.Settings(**data.storm_settings.model_dump(exclude_none=True)),
        worm_settings=sandworm.Settings(**worm),
        load_settings=shield.LoadSettings(**data.load_settings.model_dump(exclude_none=True)),
        disruption=impact.Settings(**data.disruption.model_dump(exclude_none=True)),
    )
