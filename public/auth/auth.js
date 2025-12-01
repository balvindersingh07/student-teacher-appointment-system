/* ===========================================================
   GLOBAL LOG FUNCTION
=========================================================== */
function log(msg) {
    console.log(`[AUTH] ${msg}`);
}


/* ===========================================================
   LOGIN FUNCTION (HOSTING SAFE)
=========================================================== */
async function login() {

    const email = document.getElementById("email").value.trim();
    const pass  = document.getElementById("password").value.trim();
    const selectedRole = document.getElementById("role").value;

    if (!email || !pass) return alert("Email & Password required!");

    try {
        const res = await auth.signInWithEmailAndPassword(email, pass);
        const uid = res.user.uid;

        log("Login Success → " + email);

        // Fetch user record
        const userDoc = await db.collection("users").doc(uid).get();
        if (!userDoc.exists) return alert("User record missing!");

        const user = userDoc.data();

        // Wrong role
        if (user.role !== selectedRole) {
            alert("Wrong role selected!");
            await auth.signOut();
            return;
        }

        /* ----------------------------------------------------
           STUDENT LOGIN
        ---------------------------------------------------- */
        if (user.role === "student") {
            const s = await db.collection("students").doc(uid).get();
            if (!s.exists) return alert("Student profile missing!");

            if (s.data().status !== "approved") {
                alert("Admin approval required!");
                return;
            }

            window.location.href = "/student/dashboard.html";
            return;
        }

        /* ----------------------------------------------------
           TEACHER LOGIN
        ---------------------------------------------------- */
        if (user.role === "teacher") {
            const t = await db.collection("teachers").doc(uid).get();
            if (!t.exists) return alert("Teacher record missing!");

            window.location.href = "/teacher/dashboard.html";
            return;
        }

        /* ----------------------------------------------------
           ADMIN LOGIN
        ---------------------------------------------------- */
        if (user.role === "admin") {
            const a = await db.collection("admins").doc(uid).get();
            if (!a.exists) return alert("Admin record missing!");

            window.location.href = "/admin/dashboard.html";
            return;
        }

    } catch (err) {
        alert(err.message);
    }
}



/* ===========================================================
   REGISTER FUNCTION (HOSTING SAFE)
=========================================================== */
async function register() {

    const name   = document.getElementById("fullname").value.trim();
    const email  = document.getElementById("email").value.trim();
    const pass   = document.getElementById("password").value.trim();
    const dept   = document.getElementById("department").value.trim();
    const enroll = document.getElementById("enroll").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const role   = document.getElementById("role").value.trim();

    if (!name || !email || !pass || !mobile)
        return alert("Please fill all required fields!");

    try {
        const res = await auth.createUserWithEmailAndPassword(email, pass);
        const uid = res.user.uid;

        log("Registering new → " + role);

        // Save main user record
        await db.collection("users").doc(uid).set({
            uid,
            name,
            email,
            role,
            createdAt: new Date()
        });

        /* ------------------------------
           STUDENT RECORD
        ------------------------------ */
        if (role === "student") {
            await db.collection("students").doc(uid).set({
                uid,
                name,
                email,
                department: dept,
                enroll,
                mobile,
                status: "pending",
                createdAt: new Date()
            });
        }

        /* ------------------------------
           TEACHER RECORD
        ------------------------------ */
        if (role === "teacher") {
            await db.collection("teachers").doc(uid).set({
                uid,
                name,
                email,
                department: dept,
                mobile,
                subject: "Not Set",
                createdAt: new Date()
            });
        }

        /* ------------------------------
           ADMIN RECORD
        ------------------------------ */
        if (role === "admin") {
            await db.collection("admins").doc(uid).set({
                uid,
                name,
                email,
                mobile,
                createdAt: new Date()
            });
        }

        alert("Registration Successful!");
        window.location.href = "/auth/login.html";

    } catch (err) {
        alert(err.message);
    }
}
