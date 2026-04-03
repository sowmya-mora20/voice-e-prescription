const patients = [
  { name: "Rahul Sharma", age: 32, status: "Completed" },
  { name: "Priya Verma", age: 24, status: "In Progress" },
  { name: "Amit Kumar", age: 45, status: "Scheduled" },
];

export default function PatientQueue() {
  return (
    <div className="bg-white p-4 rounded-xl shadow">
      <h2 className="font-semibold mb-3">Patient Queue</h2>

      {patients.map((p, i) => (
        <div key={i} className="flex justify-between border-b py-2">
          <div>
            <p>{p.name}</p>
            <p className="text-sm text-gray-500">{p.age} yrs</p>
          </div>
          <span className="text-sm">{p.status}</span>
        </div>
      ))}
    </div>
  );
}