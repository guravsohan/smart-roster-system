import { sampleData } from "./data/sampleData";

export default function App() {
  const { employees, brands, processes, assignments, pods, holidays, leaves } = sampleData;

  const brandPeople = (brandId) => {
    const procIds = processes.filter((p) => p.brandId === brandId).map((p) => p.id);
    return new Set(assignments.filter((a) => procIds.includes(a.processId)).map((a) => a.employeeId));
  };
  const soloCount = brands.filter((b) => brandPeople(b.id).size === 1).length;
  const pct = Math.round((soloCount / brands.length) * 100);

  return (
    <div style={{ padding: 24, fontFamily: "sans-serif", textAlign: "left" }}>
      <h1>Sample data check</h1>
      <ul>
        <li>Employees: {employees.length}</li>
        <li>Brands: {brands.length}</li>
        <li>Solo brands: {soloCount} ({pct}%)</li>
        <li>Processes: {processes.length}</li>
        <li>Assignments: {assignments.length}</li>
        <li>Pods: {pods.length}</li>
        <li>Holidays: {holidays.length}</li>
        <li>Leaves: {leaves.length}</li>
      </ul>
    </div>
  );
}