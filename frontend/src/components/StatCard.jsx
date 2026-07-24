// // Small KPI card used in the stat rows at the top of each dashboard
// // (e.g. Total / Pending / Approved / Rejected), matching the reference template.
// const StatCard = ({ icon, label, value, tone = 'blue', sub }) => (
//   <div className="stat-card">
//     <div className={`stat-icon tone-${tone}`}>{icon}</div>
//     <div>
//       <div className="stat-value">{value}</div>
//       <div className="stat-label">{label}</div>
//       {sub && <div className="stat-sub">{sub}</div>}
//     </div>
//   </div>
// );

// export default StatCard;




// Small KPI card used in the stat rows at the top of each dashboard
// (e.g. Total / Pending / Approved / Rejected), matching the reference template.
const StatCard = ({ icon, label, value, tone = 'blue', sub }) => (
  <div className="stat-card">
    <div className={`stat-icon tone-${tone}`}>{icon}</div>
    <div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  </div>
);

export default StatCard;
