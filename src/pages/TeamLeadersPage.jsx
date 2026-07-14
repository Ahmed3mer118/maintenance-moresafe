import TeamLeadersPanel from '../components/dashboard/TeamLeadersPanel';

export default function TeamLeadersPage() {
  return (
    <div className="page-container space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Team Leaders / قادة الفرق</h1>
        <p className="text-sm text-gray-500">
          Create leaders and assign them to one or more teams
          {' — '}
          إنشاء القادة وربطهم بفرق متعددة
        </p>
      </div>
      <TeamLeadersPanel />
    </div>
  );
}
