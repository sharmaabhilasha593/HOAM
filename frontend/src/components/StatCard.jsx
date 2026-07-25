// const StatCard = ({ icon: Icon, label, value, tone = 'blue', sub }) => {
//   return (
//     <div className="stat-card">
//       <div className={`stat-icon tone-${tone}`}>
//         {typeof Icon === 'function' ? (
//           <Icon size={20} />
//         ) : typeof Icon === 'object' && Icon ? (
//           Icon
//         ) : (
//           <span style={{ fontSize: 18 }}>{Icon || '📊'}</span>
//         )}
//       </div>
//       <div className="stat-details">
//         <div className="stat-value">{value}</div>
//         <div className="stat-label">{label}</div>
//         {sub && <div className="stat-sub">{sub}</div>}
//       </div>
//     </div>
//   );
// };

// export default StatCard;
const StatCard = ({ icon: Icon, label, value, tone = 'blue', sub }) => {
  return (
    <div className="stat-card">
      <div className={`stat-icon tone-${tone}`}>
        {typeof Icon === 'string' ? (
          <span style={{ fontSize: 18 }}>{Icon}</span>
        ) : Icon ? (
          <Icon size={20} />
        ) : (
          <span style={{ fontSize: 18 }}>📊</span>
        )}
      </div>
      <div className="stat-details">
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
    </div>
  );
};

export default StatCard;