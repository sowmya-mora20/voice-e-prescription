import { Mic, Plus, Clock, Settings, Calendar, PlusSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Papa from "papaparse";
import Login from "./Login";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Appointments from "./Appointments";

function MainApp({ setRole }) {

  // ✅ STATES
  const [data, setData] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [meds, setMeds] = useState([]);
  const [medicineList, setMedicineList] = useState([]);
  const [patientList, setPatientList] = useState([]); // kept
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [user, setUser] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const navigate = useNavigate();

  // ✅ LOGOUT
 const handleLogout = async () => {
  await signOut(auth);
  if (setRole) {
    setRole(null); // 🔥 go back to Landing screen
  }
};

  // ✅ AUTH
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // ✅ LOAD MEDICINES
  useEffect(() => {
    fetch("/data/medicines.csv")
      .then(res => res.text())
      .then(csv => {
        const parsed = Papa.parse(csv, { header: true }).data
          .filter(row => row.name); // ✅ remove empty rows
        setMedicineList(parsed);
      });
  }, []);

  // ✅ LOAD GOOGLE SHEET
  const fetchAppointments = () => {
  fetch("https://opensheet.elk.sh/1D9aSXfcSiWTBi_IDhZvU2Goncz9a5ievQWtUUEGgGxk/Sheet1")
    .then(res => res.json())
    .then(res => {
      setData(res);
      setPatientList(res);
    });
};

useEffect(() => {
  fetchAppointments();
}, []);

  // 🎤 START LISTENING
  const startListening = () => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Use Google Chrome for speech recognition");
      return;
    }

    const SpeechRecognition = window.webkitSpeechRecognition;
    const recog = new SpeechRecognition();

    recog.continuous = true;
    recog.interimResults = true;

    recog.onstart = () => setListening(true);

    recog.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }
      setText(transcript);
    };

    recog.onend = () => setListening(false);

    recog.start();
    setRecognition(recog);
  };

  // 🛑 STOP
  const stopListening = () => {
    if (recognition) {
      recognition.stop();
      setListening(false);
    }
  };

  // 🧠 EXTRACT MEDICINES (IMPROVED BUT SAME LOGIC)
  const extractMedicines = (input) => {
    const results = [];
    const parts = input.toLowerCase().split(/and|,/);

    parts.forEach((part) => {

      let m = 1, a = 1, n = 1;

      if (part.includes("once daily")) {
        m = 1; a = 0; n = 0;
      } else if (part.includes("twice daily")) {
        m = 1; a = 0; n = 1;
      } else if (part.includes("thrice daily")) {
        m = 1; a = 1; n = 1;
      } else if (part.includes("morning")) {
        m = 1; a = 0; n = 0;
      } else if (part.includes("afternoon")) {
        m = 0; a = 1; n = 0;
      } else if (part.includes("night")) {
        m = 0; a = 0; n = 1;
      }

      let duration = "5 days";
      const match = part.match(/\d+\s*days/);
      if (match) duration = match[0];

      medicineList.forEach((med) => {
        if (!med.name) return;

        const medNameOnly = med.name.toLowerCase().split(" ")[0];
        const cleanPart = part.replace(/\s+/g, "");

        if (cleanPart.includes(medNameOnly)) {
          results.push({
            name: med.name,
            dosage: med.name.match(/\d+mg/)?.[0] || "",
            m,
            a,
            n,
            duration,
            notes: "After food",
          });
        }
      });

    });

    return results;
  };

  // 🔄 UPDATE MEDS
  useEffect(() => {
    const extracted = extractMedicines(text);
    setMeds(extracted);
  }, [text, medicineList]);

  // ❌ REMOVE
  const removeMedicine = (index) => {
    const updated = meds.filter((_, i) => i !== index);
    setMeds(updated);
  };

  // ✏️ UPDATE FIELD
  const updateField = (index, field, value) => {
    const updated = [...meds];
    updated[index][field] = field === "duration" ? value : Number(value);
    setMeds(updated);
  };

  // 📅 FILTER
  const filteredData = selectedDate
    ? data.filter((row) => row.Date === selectedDate)
    : [];

  if (!user) {
    return <Login setUser={setUser} />;
  }


  return (
    <div className="h-screen flex flex-col bg-[#f4f6f8]">

      {/* HEADER */}
      <div className="bg-white px-6 py-4 shadow-sm flex justify-between items-center">

        <div className="flex items-center gap-4">
          <h1 className="font-bold text-xl text-green-900">SIGNN</h1>

          <div>
            <p className="font-semibold text-gray-800">
              Dr Lakshmi Hair and Skin Clinic
            </p>
            <p className="text-xs text-gray-400">
              BY DEPLOYH AI INNOVATION LAB
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={handleLogout} className="bg-red-500 text-white px-3 py-1 rounded text-sm">
            Logout
          </button>

          <div className="text-right">
            <p className="font-medium text-gray-800">Dr. Lakshmi</p>
            <p className="text-xs text-green-600">
              Verified Dermatologist
            </p>
          </div>

          <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
            👩‍⚕️
          </div>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex flex-1">

        {/* SIDEBAR */}
        <div className="w-20 bg-white flex flex-col items-center py-4 shadow-sm">
          <div className="bg-green-700 p-3 rounded-xl text-white">
            <Mic size={20} />
          </div>

          <div className="mt-6 space-y-6 text-gray-500">

  

  {/* 📅 Calendar */}
  <div
    onClick={() => setShowCalendar(true)}
    className="cursor-pointer hover:text-green-700"
  >
    <Calendar />
  </div>

  <Clock />
  <Settings />

</div>
        </div>

        {/* LEFT PANEL */}
        <div className="w-[350px] p-5 space-y-5">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full mb-3 p-2 border rounded"
          />

          <button
            onClick={listening ? stopListening : startListening}
            className="w-full bg-green-800 text-white py-3 rounded-xl"
          >
            🎤 {listening ? "Stop Recording" : "Start Recording"}
          </button>

          <div className="bg-white rounded-xl p-3 text-sm text-gray-500 border">
            {text || "Speak to generate prescription..."}
          </div>

          {/* PATIENTS */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h2 className="font-semibold mb-3">Patients</h2>

            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {filteredData.map((p, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedPatient(p)}
                  className={`p-2 border rounded-lg cursor-pointer ${
                    selectedPatient?.Name === p.Name
                      ? "bg-green-100"
                      : "hover:bg-gray-100"
                  }`}
                >
                  <p className="font-medium">{p.Name}</p>
                  <p className="text-xs text-gray-500">
                    {p.Age} years • {p.Time}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex-1 p-6">
          <div className="bg-white rounded-3xl shadow-sm overflow-hidden">

            {/* HEADER */}
            <div className="bg-gradient-to-r from-green-900 to-green-600 text-white p-6 flex justify-between items-start">
              <div>
                <h1 className="text-xl font-semibold">
                  Dr Lakshmi Hair and Skin Clinic
                </h1>
                <p className="text-sm opacity-90">
                  Dr. Lakshmi, MBBS, MD (Dermatology)
                </p>
                <p className="text-xs opacity-80 mt-1">
                  Reg. No: MED-78421 • Highstreet Mall, Hyderabad
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm">+91 98765 43210</p>
                <p className="text-xs opacity-80">Mon-Sat: 10AM-8PM</p>
              </div>
            </div>

            {/* INFO */}
            <div className="p-6 grid grid-cols-4 text-sm gap-4">
              <div>
                <p className="text-gray-400">Patient</p>
                <p className="font-medium">
                  {selectedPatient
                    ? `${selectedPatient.Name}, ${selectedPatient.Age}Y`
                    : "Select a patient"}
                </p>
              </div>

              <div>
                <p className="text-gray-400">Date</p>
                <p className="font-medium">{selectedDate}</p>
              </div>

              <div>
                <p className="text-gray-400">Diagnosis</p>
                <p className="font-medium">Contact Dermatitis</p>
              </div>

              <div>
                <p className="text-gray-400">Weight/BP</p>
                <p className="font-medium">54kg / 110/70</p>
              </div>
            </div>

            {/* TABLE / CALENDAR */}
            {showCalendar ? (
                <div className="p-4">

                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-semibold">Appointments Calendar</h3>

                     <button
                          onClick={() => navigate("/appointments")}
                           className="bg-green-700 text-white px-3 py-1 rounded"
                          >
                           + Add Appointment
                     </button>
                </div>

                <FullCalendar
                  plugins={[dayGridPlugin, timeGridPlugin]}
                  initialView="dayGridMonth"
                  events={data.map((p) => ({
                    title: `${p.Name} (${p.Time})`,
                    date: p.Date,
                  }))}
                  height={650}
                  eventClick={(info) => {
                    const name = info.event.title.substring(
                      0,
                      info.event.title.lastIndexOf(" (")
                    );

                    const patient = data.find((p) => p.Name === name);
                    setSelectedPatient(patient);
                    setSelectedDate(info.event.startStr);
                    setShowCalendar(false);
                  }}
                />
              </div>
            ) : (
              <div className="p-4">
                <h3 className="font-semibold mb-3">Prescription</h3>

                <table className="w-full text-sm border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border p-2">#</th>
                      <th className="border p-2">Medicine</th>
                      <th className="border p-2">M</th>
                      <th className="border p-2">A</th>
                      <th className="border p-2">N</th>
                      <th className="border p-2">Duration</th>
                      <th className="border p-2">Notes</th>
                      <th className="border p-2">Remove</th>
                    </tr>
                  </thead>

                  <tbody>
                    {meds.map((m, index) => (
                      <tr key={index} className="text-center">

                        <td className="border p-2">{index + 1}</td>

                        <td className="border p-2 text-left">
                          <p className="font-medium">{m.name}</p>
                          <p className="text-xs text-gray-500">{m.dosage}</p>
                        </td>

                        <td className="border p-2">
                          <input type="number" value={m.m}
                            onChange={(e) => updateField(index, "m", e.target.value)}
                            className="w-12 border rounded text-center"
                          />
                        </td>

                        <td className="border p-2">
                          <input type="number" value={m.a}
                            onChange={(e) => updateField(index, "a", e.target.value)}
                            className="w-12 border rounded text-center"
                          />
                        </td>

                        <td className="border p-2">
                          <input type="number" value={m.n}
                            onChange={(e) => updateField(index, "n", e.target.value)}
                            className="w-12 border rounded text-center"
                          />
                        </td>

                        <td className="border p-2">
                          <select value={m.duration}
                            onChange={(e) => updateField(index, "duration", e.target.value)}
                            className="border rounded p-1"
                          >
                            <option>3 days</option>
                            <option>5 days</option>
                            <option>7 days</option>
                            <option>10 days</option>
                          </select>
                        </td>

                        <td className="border p-2">{m.notes}</td>

                        <td className="border p-2">
                          <button
                            onClick={() => removeMedicine(index)}
                            className="bg-red-500 text-white px-2 py-1 rounded"
                          >
                            Remove
                          </button>
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>

              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
export default function App({ setRole }) {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainApp setRole={setRole} />} />
        <Route path="/appointments" element={<Appointments />} />
      </Routes>
    </BrowserRouter>
  );
}