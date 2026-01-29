'use client';

import { AvailabilityForm } from '@/components/AvailabilityForm';

export default function AvailabilityPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Availability</h1>
        <p className="text-gray-500 mt-1">
          Configure your weekly study schedule
        </p>
      </div>
      <AvailabilityForm />
    </div>
  );
}
