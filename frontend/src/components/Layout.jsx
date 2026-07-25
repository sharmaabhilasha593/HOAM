import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = ({ children, activeTab, onTabSelect, pageTitle, pageSubtitle }) => {
  return (
    <div className="app-layout">
      {/* Fixed Left Sidebar */}
      <Sidebar activeTab={activeTab} onTabSelect={onTabSelect} />

      {/* Main Right Shell */}
      <div className="main-wrapper">
        {/* Sticky Top Header */}
        <Navbar pageTitle={pageTitle} pageSubtitle={pageSubtitle} />

        {/* Dynamic Page Content */}
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
