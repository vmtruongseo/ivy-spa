import React from 'react';
import ConsentFormEditor from '../../_components/ConsentFormEditor';

export default function NewConsentFormPage() {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Create Consent Form</h1>
        <p className="text-muted-foreground">
          Create a new consent form template.
        </p>
      </div>
      
      <ConsentFormEditor />
    </div>
  );
}
