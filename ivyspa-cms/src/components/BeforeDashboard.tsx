import React from 'react';
import { Banner } from 'payload/components';

const BeforeDashboard: React.FC = () => {
  return (
    <div className="before-dashboard">
      <div className="before-dashboard__card">
        <h2 className="before-dashboard__title">
          Welcome to IVY Beauty & Spa Management
        </h2>
        <p className="before-dashboard__description">
          Manage your services, bookings, and content with elegance. 
          Use the sidebar to navigate through the different sections of your application.
        </p>
        
        <div className="before-dashboard__actions">
          <a href="/admin/collections/services/create" className="btn btn--style-primary btn--size-small">
            Add New Service
          </a>
          <a href="/admin/collections/blogs/create" className="btn btn--style-secondary btn--size-small">
            Write New Blog
          </a>
        </div>
      </div>
    </div>
  );
};

export default BeforeDashboard;
