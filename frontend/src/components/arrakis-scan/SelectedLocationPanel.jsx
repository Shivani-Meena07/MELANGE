
import React from "react";
import ArrakisGlyph from "./ArrakisGlyph.jsx";

function DataRow({ label, children, className = "" }) {
  return (
    <div className={`arrakis-location-row ${className}`}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function SelectedLocationPanel({
  location,
  onProceed,
  registrationMessage,
  canCreateAssessment,
  threatAssessments = [],
  threatLoading = false,
  threatError = "",
  creatingAssessment = false,
  createAssessmentError = "",
  onCreateAssessment,
}) {
  return (
    <aside className="arrakis-location-panel" aria-labelledby="location-title">
      <div className="arrakis-location-panel__identity">
        <ArrakisGlyph
          className="arrakis-location-panel__crystal"
          name="spice"
          size={34}
        />
        <div>
          <h2 id="location-title">{location.id}</h2>
          <p>{location.type}</p>
        </div>
      </div>

      <dl className="arrakis-location-data">
        <DataRow label="Resource Potential">
          <span className="arrakis-data-meter">
            <span
              className="arrakis-data-meter__track"
              role="progressbar"
              aria-label="Resource potential"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={location.resourcePotential}
            >
              <span
                className="arrakis-data-meter__fill"
                style={{ width: `${location.resourcePotential}%` }}
              />
            </span>
            <strong>{location.resourcePotential}%</strong>
          </span>
        </DataRow>

        <DataRow label="Estimated Availability">
          <strong>{location.estimatedAvailability}</strong>
        </DataRow>

        <DataRow label="Environmental Risk">
          <span className="arrakis-data-meter">
            <span
              className="arrakis-data-meter__track arrakis-data-meter__track--risk"
              role="progressbar"
              aria-label="Environmental risk level"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={location.environmentalRiskLevel}
            >
              <span
                className="arrakis-data-meter__fill arrakis-data-meter__fill--risk"
                style={{ width: `${location.environmentalRiskLevel}%` }}
              />
            </span>
            <strong>{location.environmentalRisk}</strong>
          </span>
        </DataRow>

        <DataRow label="Site Status">
          <strong className="arrakis-site-status">
            <span aria-hidden="true" />
            {location.siteStatus}
          </strong>
        </DataRow>
      </dl>

      <p className="arrakis-location-caution">{location.caution}</p>

      <section className="arrakis-threat-panel">
        <h3>THREAT INTELLIGENCE</h3>

        <button
          type="button"
          onClick={onCreateAssessment}
          disabled={!canCreateAssessment || creatingAssessment || threatLoading}
        >
          {creatingAssessment
            ? "GENERATING..."
            : "RUN NEW THREAT ASSESSMENT"}
        </button>

        {!canCreateAssessment && !registrationMessage && (
          <p>This registered site needs a region assignment before a new assessment can run.</p>
        )}

        {createAssessmentError && (
          <p className="arrakis-threat-error">
            {createAssessmentError}
          </p>
        )}

        {registrationMessage ? (
          <p role="status">{registrationMessage}</p>
        ) : threatLoading ? (
          <p>Loading threat assessments...</p>
        ) : threatError ? (
          <p>{threatError}</p>
        ) : threatAssessments.length === 0 ? (
          <p>No threat assessments available for this site.</p>
        ) : (
          <div
            className="arrakis-threat-assessment-list"
            role="region"
            aria-label="Threat assessment history"
            tabIndex={0}
          >
            <p>
              Total assessments:{" "}
              <strong>{threatAssessments.length}</strong>
            </p>

            {threatAssessments.map((item, index) => {
              const assessment = item.assessment || {};
              const storm = assessment.storm?.prediction || {};
              const worm = assessment.worm || {};
              const response = assessment.primary || {};

              return (
                <article
                  className="arrakis-threat-assessment"
                  key={item._id || index}
                >
                  <h4>Assessment {index + 1}</h4>

                  <div className="arrakis-threat-summary">
                    <p>
                      <strong>Sandstorm:</strong>{" "}
                      {storm.severity || "N/A"}
                    </p>
                    <p>
                      <strong>Sandworm:</strong>{" "}
                      {worm.severity || "N/A"}
                    </p>
                    <p>
                      <strong>Recommendation:</strong>{" "}
                      {response.action || "N/A"}
                    </p>
                  </div>

                  <p className="arrakis-threat-explanation">
                    {response.explanation ||
                      "No explanation available."}
                  </p>

                  <div className="arrakis-threat-arrivals">
                    <p>
                      Storm arrival:{" "}
                      {storm.arrival_minutes ?? "N/A"} minutes
                    </p>
                    <p>
                      Sandworm arrival:{" "}
                      {worm.arrival_minutes ?? "N/A"} minutes
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <button
        className="arrakis-proceed-button"
        type="button"
        onClick={onProceed}
      >
        <ArrakisGlyph name="proceed" size={17} />
        Proceed to Extraction Planning
      </button>
    </aside>
  );
}
