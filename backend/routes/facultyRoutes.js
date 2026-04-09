const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const Faculty = require("../models/Faculty");
const User = require("../models/User");
const { verifyToken, allowRoles } = require("../middleware/authMiddleware");

router.get("/", verifyToken, async (req, res) => {
  try {
    const faculty = await Faculty.find();
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/me", verifyToken, allowRoles("faculty"), async (req, res) => {
  try {
    const faculty = await Faculty.findOne({ email: req.user.email });

    if (!faculty) {
      return res.status(404).json({ message: "Faculty profile not found" });
    }

    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    const { name, subject, salary, email } = req.body;

    if (!name || !subject || !salary || !email) {
      return res.status(400).json({ message: "Name, subject, salary and email are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingFacultyEmail = await Faculty.findOne({ email: normalizedEmail });
    if (existingFacultyEmail) {
      return res.status(400).json({ message: "Faculty email already exists" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "Login email already exists" });
    }

    const newFaculty = await Faculty.create({
      name,
      subject,
      salary,
      email: normalizedEmail,
    });

    const hashedPassword = await bcrypt.hash("1234", 10);

    await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "faculty",
    });

    res.status(201).json(newFaculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/:id", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    const existingFaculty = await Faculty.findById(req.params.id);

    if (!existingFaculty) {
      return res.status(404).json({ message: "Faculty not found" });
    }

    const normalizedEmail = req.body.email?.trim().toLowerCase();

    if (!req.body.name || !req.body.subject || !req.body.salary || !normalizedEmail) {
      return res.status(400).json({ message: "Name, subject, salary and email are required" });
    }

    if (normalizedEmail !== existingFaculty.email) {
      const emailTaken = await Faculty.findOne({ email: normalizedEmail });
      if (emailTaken) {
        return res.status(400).json({ message: "Faculty email already exists" });
      }

      const userTaken = await User.findOne({ email: normalizedEmail });
      if (userTaken) {
        return res.status(400).json({ message: "Login email already exists" });
      }
    }

    const updatedFaculty = await Faculty.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        subject: req.body.subject,
        salary: req.body.salary,
        email: normalizedEmail,
      },
      { new: true }
    );

    const existingLinkedUser = await User.findOne({ email: existingFaculty.email });
    if (existingLinkedUser) {
      await User.findOneAndUpdate(
        { email: existingFaculty.email },
        {
          name: req.body.name,
          email: normalizedEmail,
        }
      );
    } else {
      await User.create({
        name: req.body.name,
        email: normalizedEmail,
        password: await bcrypt.hash("1234", 10),
        role: "faculty",
      });
    }

    res.json(updatedFaculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/:id", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    const deletedFaculty = await Faculty.findByIdAndDelete(req.params.id);

    if (!deletedFaculty) {
      return res.status(404).json({ message: "Faculty not found" });
    }

    if (deletedFaculty.email) {
      await User.findOneAndDelete({ email: deletedFaculty.email });
    }

    res.json({ message: "Faculty deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
