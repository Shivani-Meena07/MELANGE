const severities = new Set(["Low", "Moderate", "High", "Critical"]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function finite(value, min, max) {
  return Number.isFinite(value) && value >= min && value <= max;
}

function requiredText(value, field) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Threat dashboard response has invalid ${field}`);
  }
  return value.trim();
}

export function adaptThreatDashboard(payload) {
  if (!isRecord(payload) || payload.status !== "success" ||
      payload.data_source !== "fictional_simulation" || !isRecord(payload.dashboard)) {
    throw new Error("Threat dashboard response is not a supported fictional simulation");
  }

  const data = payload.dashboard;
  if (!Array.isArray(data.forecastStats) || data.forecastStats.length < 4 ||
      !Array.isArray(data.forecastTimeline) || data.forecastTimeline.length < 2 ||
      !Array.isArray(data.threatZones) || !Array.isArray(data.alerts) ||
      !isRecord(data.priorityAction) ||
      !isRecord(data.chartScale) || !isRecord(data.forecast)) {
    throw new Error("Threat dashboard response is missing forecast data");
  }
  const forecastStats = data.forecastStats.slice(0, 4).map((stat, index) => {
    if (!isRecord(stat)) throw new Error(`Threat dashboard response has invalid forecast stat ${index}`);
    return {
      label: requiredText(stat.label, `forecast label ${index}`),
      value: requiredText(stat.value, `forecast value ${index}`),
      trend: requiredText(stat.trend, `forecast trend ${index}`),
      icon: requiredText(stat.icon, `forecast icon ${index}`),
      tone: requiredText(stat.tone, `forecast tone ${index}`),
    };
  });

  const forecastTimeline = data.forecastTimeline.map((item, index) => {
    if (!isRecord(item) || !finite(item.wind, 0, 150) ||
        !finite(item.dust, 0, 100) || !finite(item.visibility, 0, 100)) {
      throw new Error(`Threat dashboard response has invalid timeline entry ${index}`);
    }
    return {
      label: requiredText(item.label, `timeline label ${index}`),
      wind: item.wind,
      dust: item.dust,
      visibility: item.visibility,
    };
  });

  const threatZones = data.threatZones.map((zone, index) => {
    if (!isRecord(zone) || !finite(zone.risk, 0, 100) || !severities.has(zone.severity)) {
      throw new Error(`Threat dashboard response has invalid threat zone ${index}`);
    }
    if (!finite(zone.stormRisk, 0, 100) || !finite(zone.wormRisk, 0, 100)) {
      throw new Error(`Threat dashboard response has invalid zone risk indices ${index}`);
    }
    return {
      regionId: requiredText(zone.regionId, `zone region ID ${index}`),
      region: requiredText(zone.region, `zone name ${index}`),
      risk: zone.risk,
      stormRisk: zone.stormRisk,
      wormRisk: zone.wormRisk,
      severity: zone.severity,
      arrival: requiredText(zone.arrival, `zone arrival ${index}`),
    };
  });

  const alerts = data.alerts.map((alert, index) => {
    if (!isRecord(alert) || !severities.has(alert.severity) ||
        !["sandstorm", "sandworm"].includes(alert.threatKind) ||
        !Array.isArray(alert.operations)) {
      throw new Error(`Threat dashboard response has invalid alert ${index}`);
    }
    if (alert.operations.some(value => typeof value !== "string")) {
      throw new Error(`Threat dashboard response has invalid alert operations ${index}`);
    }
    return {
      id: requiredText(alert.id, `alert ID ${index}`),
      title: requiredText(alert.title, `alert title ${index}`),
      region: requiredText(alert.region, `alert region ${index}`),
      threatKind: alert.threatKind,
      severity: alert.severity,
      detected: requiredText(alert.detected, `alert timestamp ${index}`),
      arrival: requiredText(alert.arrival, `alert arrival ${index}`),
      status: "Predicted",
      description: requiredText(alert.description, `alert description ${index}`),
      consequences: requiredText(alert.consequences, `alert consequences ${index}`),
      precautions: requiredText(alert.precautions, `alert precautions ${index}`),
      operations: alert.operations,
    };
  });

  if (!finite(data.chartScale.windMaxKmh, 0.01, 150)) {
    throw new Error("Threat dashboard response has invalid chart scale");
  }
  const prioritySeverity = data.priorityAction.severity;
  if (!severities.has(prioritySeverity)) {
    throw new Error("Threat dashboard response has invalid priority severity");
  }
  const affectedOperations = data.priorityAction.affectedOperations;
  if (!Array.isArray(affectedOperations) ||
      affectedOperations.some(value => typeof value !== "string")) {
    throw new Error("Threat dashboard response has invalid affected operations");
  }
  const availableMinutes = data.priorityAction.availableMinutes;
  if (availableMinutes !== null && !finite(availableMinutes, 0, 100000)) {
    throw new Error("Threat dashboard response has invalid action timing");
  }

  return {
    source: payload.data_source,
    label: typeof payload.label === "string" ? payload.label : "",
    displayTime: requiredText(data.displayTime, "assessment timestamp"),
    forecast: data.forecast,
    forecastStats,
    forecastTimeline,
    windMaxKmh: data.chartScale.windMaxKmh,
    threatZones,
    priorityAction: {
      title: requiredText(data.priorityAction.title, "priority action"),
      region: requiredText(data.priorityAction.region, "priority action region"),
      severity: prioritySeverity,
      explanation: requiredText(data.priorityAction.explanation, "priority action explanation"),
      availableMinutes,
      affectedOperations,
    },
    alerts,
  };
}
