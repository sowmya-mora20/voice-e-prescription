import { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [view, setView] = useState("timeGridWeek");
  const [showCalendar, setShowCalendar] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    Name: "",
    Age: "",
    Date: "",
    Time: "",
    Diagnosis: "",
    Doctor: ""
  });
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const WRITE_API = "https://script.google.com/macros/s/AKfycbxnQqbzXkHbRr1w5rI2q0rnAeo6MV5Vk3dsR7TLZLjanrqXViR0dAL3qRUqsbbRtozYeA/exec";
  const READ_API = "https://opensheet.elk.sh/1D9aSXfcSiWTBi_IDhZvU2Goncz9a5ievQWtUUEGgGxk/Sheet1";

  // 📥 LOAD DATA
  const fetchAppointments = async () => {
    const res = await fetch(READ_API);
    const data = await res.json();
    console.log("DATA FROM SHEET:", data);
    setAppointments(data);
  };

  useEffect(() => {
    fetchAppointments();
  }, []);
  const isSlotBooked = (date, time) => {
  return appointments.some(
    a => a.Date === date && a.Time === time
  );
};
  // ➕ ADD
  const addAppointment = async () => {
  if (isSlotBooked(form.Date, form.Time)) {
    setErrorMsg("❌ Slot already booked!");
    setTimeout(() => setErrorMsg(""), 3000);
    return;
  }

  const newItem = { ...form };

  // 🔥 instant UI update
  setAppointments(prev => [...prev, newItem]);

  // 🔥 send to backend
  const formData = new FormData();
  Object.keys(newItem).forEach(key => {
    formData.append(key, newItem[key]);
  });

  fetch(WRITE_API, {
    method: "POST",
    body: formData,
    mode: "no-cors"
  });

  // reset form
  setForm({
    Name: "",
    Age: "",
    Date: "",
    Time: "",
    Diagnosis: "",
    Doctor: ""
  });

  // 🔄 optional sync (slow)
  setTimeout(fetchAppointments, 5000);
};

  // ❌ DELETE
  const deleteAppointment = async (name) => {
    setAppointments(prev => prev.filter(a => a.Name !== name));

    fetch(`${WRITE_API}?action=delete&name=${name}`, {
      method: "GET",
      mode: "no-cors"
    });
  };

  const formatTime = (timeStr) => {
  if (!timeStr) return "00:00";

  const [time, modifier] = timeStr.split(" ");
  let [hours, minutes] = time.split(":");

  if (modifier === "PM" && hours !== "12") {
    hours = parseInt(hours) + 12;
  }
  if (modifier === "AM" && hours === "12") {
    hours = "00";
  }

  return `${hours.toString().padStart(2, "0")}:${minutes}`;
};
  // 🔥 Convert to FullCalendar events
  
  const events = appointments
  .filter(a => 
  (!selectedDoctor || a.Doctor === selectedDoctor) &&
  a.Name.toLowerCase().includes(search.toLowerCase())
)
  .map(a => {
    const startTime = `${a.Date}T${formatTime(a.Time)}`;

    const startDate = new Date(startTime);
    const endDate = new Date(startDate.getTime() + 15 * 60000); // +15 mins

    return {
  title: `${a.Name}`,
  start: startDate,
  end: endDate,
  extendedProps: {
    doctor: a.Doctor,
    time: a.Time
  },
  className: "custom-event"
};
  })
  .filter(Boolean);
  const dailyCount = {};

appointments.forEach(a => {
  if (!dailyCount[a.Date]) {
    dailyCount[a.Date] = 0;
  }
  dailyCount[a.Date]++;
});
const [showAll, setShowAll] = useState(false);
 return (
  <div className="flex h-screen bg-gray-100">

    {/* SIDEBAR */}
    <div className="w-20 bg-white shadow flex flex-col items-center py-6">
      <button
        onClick={() => setShowCalendar(false)}
        className={`mb-6 text-2xl ${!showCalendar ? "text-green-600" : ""}`}
      >
        📝
      </button>

      <button
        onClick={() => setShowCalendar(true)}
        className={`text-2xl ${showCalendar ? "text-green-600" : ""}`}
      >
        📅
      </button>
    </div>

    {/* MAIN */}
    <div className="flex-1 p-6 overflow-auto">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Appointments</h2>

        <button
          onClick={() => window.location.reload()}
          className="bg-red-500 text-white px-4 py-2 rounded-lg shadow"
        >
          Logout
        </button>
      </div>

      {/* ERROR */}
      {errorMsg && (
        <div className="bg-red-500 text-white px-4 py-2 mb-4 rounded">
          {errorMsg}
        </div>
      )}

      {/* 🔁 SWITCH */}
      {!showCalendar ? (
        <>
          {/* ================= FORM ================= */}
          <div className="bg-white p-6 rounded-2xl shadow mb-6">
            <h3 className="font-semibold mb-4">Book Appointment</h3>

            <div className="grid grid-cols-4 gap-3">

              <input
                placeholder="Name"
                value={form.Name}
                onChange={e => setForm({...form, Name: e.target.value})}
                className="border p-2 rounded"
              />

              <input
                placeholder="Age"
                value={form.Age}
                onChange={e => setForm({...form, Age: e.target.value})}
                className="border p-2 rounded"
              />

              <input
                type="date"
                value={form.Date}
                onChange={e => setForm({...form, Date: e.target.value})}
                className="border p-2 rounded"
              />

              <select
                value={form.Diagnosis}
                onChange={e => setForm({...form, Diagnosis: e.target.value})}
                className="border p-2 rounded"
              >
                <option value="">Diagnosis</option>
                <option>Skin</option>
                <option>Hair</option>
                <option>Teeth</option>
                <option>Eyes</option>
                <option>Bone</option>
              </select>

              <select
                value={form.Doctor}
                onChange={e => setForm({...form, Doctor: e.target.value})}
                className="border p-2 rounded"
              >
                <option value="">Doctor</option>
                <option>Doctor1</option>
                <option>Doctor2</option>
                <option>Doctor3</option>
                <option>Doctor4</option>
              </select>

              <select
                value={form.Time}
                onChange={e => setForm({...form, Time: e.target.value})}
                className="border p-2 rounded"
              >
                <option value="">Time</option>

                {[
                  "09:00 AM","10:00 AM","11:00 AM","12:00 PM",
                  "04:00 PM","05:00 PM","06:00 PM","07:00 PM","08:00 PM"
                ].map(slot => (
                  <option key={slot}>{slot}</option>
                ))}
              </select>

            </div>

            <button
              onClick={addAppointment}
              className="mt-4 bg-green-700 text-white px-6 py-2 rounded-lg"
            >
              Add Appointment
            </button>
          </div>

          {/* ================= LIST (UNCHANGED LOGIC) ================= */}
          <div className="bg-white p-4 rounded-2xl shadow">
            {(showAll ? appointments : appointments.slice(0, 5))
              .filter(a => !selectedDoctor || a.Doctor === selectedDoctor)
              .map((a, i) => (
                <div key={i} className="flex justify-between border-b p-3">
                  <p>
                    {a.Name} • {a.Time} • {a.Date} • {a.Doctor}
                  </p>
                  <button
                    onClick={() => deleteAppointment(a.Name)}
                    className="text-red-500"
                  >
                    Delete
                  </button>
                </div>
            ))}

            {appointments.length > 5 && (
              <button
                onClick={() => setShowAll(!showAll)}
                className="text-blue-600 mt-2"
              >
                {showAll ? "View Less" : "View More"}
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          {/* ================= CALENDAR ================= */}

          <div className="flex justify-between mb-4">

            <input
              type="text"
              placeholder="Search patient..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border px-3 py-2 rounded w-64"
            />

            <div className="flex gap-2">
              <button onClick={() => setView("timeGridDay")} className="btn">Day</button>
              <button onClick={() => setView("timeGridWeek")} className="btn">Week</button>
              <button onClick={() => setView("dayGridMonth")} className="btn">Month</button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-4">
            <FullCalendar
              plugins={[timeGridPlugin, interactionPlugin]}
              initialView={view}
              key={view}
              events={events}

              slotMinTime="09:00:00"
              slotMaxTime="21:00:00"
              slotDuration="01:00:00"
              slotLabelInterval="01:00:00"

              businessHours={[
                { startTime: "09:00", endTime: "13:00" },
                { startTime: "16:00", endTime: "21:00" }
              ]}
              
              eventClick={(info) => {
                alert(
                  `Patient: ${info.event.title}
Doctor: ${info.event.extendedProps.doctor}
Time: ${info.event.extendedProps.time}`
                );
              }}

              eventContent={(eventInfo) => {
  const { event } = eventInfo;

  return (
    <div className="event-card">
      
      <p className="event-title">
        {event.title}
      </p>

      <p className="event-time">
        {event.extendedProps.time}
      </p>

      <p className="event-doctor">
        {event.extendedProps.doctor}
      </p>

    </div>
  );
}}
            />
          </div>
        </>
      )}
    </div>
  </div>
);
}