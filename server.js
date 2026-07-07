const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.json());

// Temporary employee data
// Temporary employee data
let employees = [
    {
        id: 1,
        name: "Harvey Colada",
        position: "Head Barber"
    },
    {
        id: 2,
        name: "Francis Conje",
        position: "Hair Colorist"
    }
];
// =========================
// POST - Login
// =========================
app.post("/api/login", (req, res) => {
    const { email, password } = req.body;

    if (email === "admin@cliptime.com" && password === "admin123") {
        return res.json({
            success: true,
            message: "Login Successful",
            user: {
                name: "Administrator",
                email
            }
        });
    }

    res.status(401).json({
        success: false,
        message: "Invalid email or password"
    });
});

// =========================
// GET - Employees
// =========================
app.get("/api/employees", (req, res) => {
    res.json(employees);
});

// =========================
// DELETE - Employee
// =========================
app.delete("/api/employees/:id", (req, res) => {

    const id = parseInt(req.params.id);

    const index = employees.findIndex(emp => emp.id === id);

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: "Employee not found"
        });
    }

    const deletedEmployee = employees.splice(index, 1);

    res.json({
        success: true,
        message: "Employee deleted successfully",
        employee: deletedEmployee[0]
    });

});

// Home
app.get("/", (req, res) => {
    res.send("Employee Attendance Management API is running!");
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});