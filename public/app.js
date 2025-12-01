/* ==============================================================
   GLOBAL LOGGER
============================================================== */
function log(msg) {
    console.log(`[LOG - ${new Date().toLocaleString()}] ${msg}`);
}


/* ==============================================================
   AUTH TRACKER
============================================================== */
auth.onAuthStateChanged(user => {
    if (user) log("Active User → " + user.uid);
});


/* ==============================================================
   STUDENT → BOOK APPOINTMENT
============================================================== */
function saveAppointment(studentId, teacher, date, time, reason) {

    if (!teacher || !date || !time || !reason) {
        alert("Please fill all fields!");
        return;
    }

    log("Booking appointment…");

    db.collection("appointments")
        .add({
            studentId,
            teacher,
            date,
            time,
            reason,
            status: "pending",
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        })
        .then(() => {
            alert("Appointment Booked!");
            window.location.href = "/student/dashboard.html";
        })
        .catch(err => alert(err.message));
}


/* ==============================================================
   STUDENT → LOAD MY APPOINTMENTS
============================================================== */
function loadStudentAppointments() {
    const user = auth.currentUser;
    if (!user) return;

    const container = document.getElementById("appointmentList");
    if (!container) return;

    db.collection("appointments")
        .where("studentId", "==", user.uid)
        .orderBy("createdAt", "desc")
        .onSnapshot(snapshot => {

            if (snapshot.empty) {
                container.innerHTML = "<p>No Appointments Found.</p>";
                return;
            }

            let html = "";

            snapshot.forEach(doc => {
                const a = doc.data();

                const statusClass =
                    a.status === "approved"
                        ? "approved"
                        : a.status === "cancelled"
                            ? "cancelled"
                            : "pending";

                html += `
                    <div class="appointment-card">
                        <p><b>Teacher:</b> ${a.teacher}</p>
                        <p><b>Date:</b> ${a.date}</p>
                        <p><b>Time:</b> ${a.time}</p>
                        <p><b>Reason:</b> ${a.reason}</p>
                        <p class="status ${statusClass}">${a.status.toUpperCase()}</p>
                    </div>
                `;
            });

            container.innerHTML = html;
        });
}


/* ==============================================================
   TEACHER → SAVE SCHEDULE
============================================================== */
function saveSchedule(teacherId, date, time, note) {

    if (!date || !time) {
        alert("Please select Date & Time!");
        return;
    }

    db.collection("teacher_schedule")
        .add({
            teacherId,
            date,
            time,
            note,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        })
        .then(() => alert("Schedule Saved!"))
        .catch(err => alert(err.message));
}


/* ==============================================================
   ADMIN / TEACHER → UPDATE APPOINTMENT STATUS
============================================================== */
function updateAppointmentStatus(id, status) {

    db.collection("appointments")
        .doc(id)
        .update({ status })
        .then(() => {
            alert(`Appointment ${status}`);
            window.location.reload();
        })
        .catch(err => alert(err.message));
}


/* ==============================================================
   ADMIN → APPROVE STUDENT
============================================================== */
function approveStudent(studentId) {
    db.collection("students")
        .doc(studentId)
        .update({ status: "approved" })
        .then(() => {
            alert("Student Approved!");
            window.location.reload();
        })
        .catch(err => alert(err.message));
}


/* ==============================================================
   ADMIN → REJECT STUDENT
============================================================== */
function rejectStudent(studentId) {
    db.collection("students")
        .doc(studentId)
        .delete()
        .then(() => {
            alert("Student Rejected!");
            window.location.reload();
        })
        .catch(err => alert(err.message));
}


/* ==============================================================
   CHAT → SEND MESSAGE
============================================================== */
function sendMessage(senderId, receiverId, message) {

    if (!message.trim()) return;

    db.collection("messages")
        .add({
            senderId,
            receiverId,
            message,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        })
        .catch(err => alert(err.message));
}


/* ==============================================================
   CHAT → LOAD MESSAGES
============================================================== */
function loadChat(user1, user2, callback) {

    return db.collection("messages")
        .orderBy("timestamp")
        .onSnapshot(snapshot => {

            const messages = [];

            snapshot.forEach(doc => {
                const m = doc.data();

                const isMatch =
                    (m.senderId === user1 && m.receiverId === user2) ||
                    (m.senderId === user2 && m.receiverId === user1);

                if (isMatch) messages.push(m);
            });

            callback(messages);
        });
}
