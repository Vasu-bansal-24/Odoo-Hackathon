import "./Activity.css";

const STATUS_CONFIG = {
  in_progress: { label: "In Progress", color: "blue" },
  blocked: { label: "Blocked", color: "red" },
  ready: { label: "Ready for Next Stage", color: "green" },
};

const STAGES = ["New Request", "In Progress", "Repaired", "Scrap"];

export default function Activity({
  activity = {
    subject: "Test activity",
    createdBy: "Mitchell Admin",
    equipment: "Acer Laptop / LP-203-19281928",
    category: "Computers",
    requestDate: "2025-12-18",
    maintenanceType: "Corrective",
    team: "Internal Maintenance",
    technician: "Aka Foster",
    scheduledDate: "2025-12-28 14:30",
    duration: "06:00",
    priority: 2, // 0=Low,1=Normal,2=High,3=Critical
    company: "My Company (San Francisco)",
    stage: "In Progress",
    status: "in_progress",
  },
}) {
  const status = STATUS_CONFIG[activity.status];

  return (
    <div className="activity-wrapper">
      {/* ===== TOP BLACK SECTION ===== */}
      <div className="activity-top-section">
        <div className="activity-header">
          <div className="activity-title">
            <span className="badge">New</span>
            <div className="activity-title-chip">Test activity</div>
          </div>

          <div className="stage-tracker">
            {STAGES.map((s) => (
              <span
                key={s}
                className={`stage ${s === activity.stage ? "active" : ""}`}
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className={`status-indicator ${status.color}`}>
          ● {status.label}
        </div>
      </div>

      {/* ===== BODY ===== */}
      <div className="activity-body">
        <div className="column">
          <Field label="Subject" value={activity.subject} />
          <Field label="Created By" value={activity.createdBy} />
          <Field label="Equipment" value={activity.equipment} />
          <Field label="Category" value={activity.category} />
          <Field label="Request Date" value={activity.requestDate} />
          <Field label="Maintenance Type" value={activity.maintenanceType} />
        </div>

        <div className="column">
          <Field label="Team" value={activity.team} />
          <Field label="Technician" value={activity.technician} />
          <Field label="Scheduled Date" value={activity.scheduledDate} />
          <Field label="Duration" value={`${activity.duration} hours`} />
          <Priority level={activity.priority} />
          <Field label="Company" value={activity.company} />
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <div className="activity-footer">
        <button className="tab active">Notes</button>
        <button className="tab">Instructions</button>
      </div>
    </div>
  );
}

/* ===== Reusable Components ===== */

function Field({ label, value }) {
  return (
    <div className="field">
      <span className="label">{label}</span>
      <span className="value">{value}</span>
    </div>
  );
}

function Priority({ level }) {
  const levels = ["Low", "Normal", "High", "Critical"];
  const safeIndex = Math.max(0, Math.min(level, 3));

  return (
    <div className="field">
      <span className="label">Priority</span>
      <div className={`priority-pill ${levels[safeIndex].toLowerCase()}`}>
        {levels[safeIndex]}
      </div>
    </div>
  );
}
