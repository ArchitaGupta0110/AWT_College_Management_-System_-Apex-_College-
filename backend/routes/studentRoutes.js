const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const Student = require("../models/Student");
const User = require("../models/User");
const { verifyToken, allowRoles } = require("../middleware/authMiddleware");

router.get("/", verifyToken, async (req, res) => {
  try {
    const students = await Student.find().sort({ enroll: 1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/me", verifyToken, allowRoles("student"), async (req, res) => {
  try {
    const student = await Student.findOne({ email: req.user.email });

    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    const { name, enroll, email } = req.body;

    if (!name || !enroll || !email) {
      return res.status(400).json({ message: "Name, enrollment and email are required" });
    }

    const existingStudent = await Student.findOne({ enroll });
    if (existingStudent) {
      return res.status(400).json({ message: "Enrollment already exists" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingStudentEmail = await Student.findOne({ email: normalizedEmail });
    if (existingStudentEmail) {
      return res.status(400).json({ message: "Student email already exists" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "Login email already exists" });
    }

    const student = await Student.create({
      name,
      enroll,
      email: normalizedEmail,
    });

    const hashedPassword = await bcrypt.hash(enroll, 10);

    await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "student",
    });

    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/:id", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    const existingStudent = await Student.findById(req.params.id);

    if (!existingStudent) {
      return res.status(404).json({ message: "Student not found" });
    }

    const normalizedEmail = req.body.email?.trim().toLowerCase();

    if (!req.body.name || !req.body.enroll || !normalizedEmail) {
      return res.status(400).json({ message: "Name, enrollment and email are required" });
    }

    if (normalizedEmail !== existingStudent.email) {
      const emailTaken = await Student.findOne({ email: normalizedEmail });
      if (emailTaken) {
        return res.status(400).json({ message: "Student email already exists" });
      }

      const userTaken = await User.findOne({ email: normalizedEmail });
      if (userTaken) {
        return res.status(400).json({ message: "Login email already exists" });
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        enroll: req.body.enroll,
        email: normalizedEmail,
      },
      { new: true }
    );

    const userUpdate = {
      name: req.body.name,
      email: normalizedEmail,
    };

    const hashedEnrollPassword = await bcrypt.hash(req.body.enroll, 10);
    if (req.body.enroll !== existingStudent.enroll) {
      userUpdate.password = hashedEnrollPassword;
    }

    const existingLinkedUser = await User.findOne({ email: existingStudent.email });
    if (existingLinkedUser) {
      await User.findOneAndUpdate({ email: existingStudent.email }, userUpdate);
    } else {
      await User.create({
        name: req.body.name,
        email: normalizedEmail,
        password: hashedEnrollPassword,
        role: "student",
      });
    }

    res.json(updatedStudent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/:id", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);

    if (!deletedStudent) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (deletedStudent.email) {
      await User.findOneAndDelete({ email: deletedStudent.email });
    }

    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
