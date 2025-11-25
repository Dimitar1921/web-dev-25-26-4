const express = require("express");
const router = express.Router();
const AppDataSource = require("../config/database");

router.post("/", async (req, res) => {
  try {
    const { name, code, credits } = req.body;

    if (!name || !code || credits === undefined) {
      return res.status(400).json({
        error: "Name, code, and credits are required",
      });
    }

    const subjectRepo = AppDataSource.getRepository("Subject");
    const existingSubject = await subjectRepo.findOne({
      where: { code },
    });

    if (existingSubject) {
      return res.status(400).json({ error: "Subject code must be unique" });
    }

    const subject = subjectRepo.create({
      name,
      code,
      credits: parseInt(credits),
    });

    const savedSubject = await subjectRepo.save(subject);
    res.status(201).json(savedSubject);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const subjectRepo = AppDataSource.getRepository("Subject");
    const subjects = await subjectRepo.find({
      relations: ["students"],
    });

    res.json(subjects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const subjectRepo = AppDataSource.getRepository("Subject");
    const subject = await subjectRepo.findOne({
      where: { id: parseInt(req.params.id) },
      relations: ["students"],
    });

    if (!subject) {
      return res.status(404).json({ error: "Subject not found" });
    }

    res.json(subject);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, code, credits } = req.body;
    const subjectRepo = AppDataSource.getRepository("Subject");

    const subject = await subjectRepo.findOne({
      where: { id: parseInt(req.params.id) },
    });

    if (!subject) {
      return res.status(404).json({ error: "Subject not found" });
    }

    if (code && code !== subject.code) {
      const existingSubject = await subjectRepo.findOne({
        where: { code },
      });

      if (existingSubject) {
        return res.status(400).json({ error: "Subject code must be unique" });
      }
      subject.code = code;
    }

    if (name) subject.name = name;
    if (credits !== undefined) subject.credits = parseInt(credits);

    const updatedSubject = await subjectRepo.save(subject);
    const result = await subjectRepo.findOne({
      where: { id: updatedSubject.id },
      relations: ["students"],
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const subjectRepo = AppDataSource.getRepository("Subject");
    const subject = await subjectRepo.findOne({
      where: { id: parseInt(req.params.id) },
    });

    if (!subject) {
      return res.status(404).json({ error: "Subject not found" });
    }

    await subjectRepo.remove(subject);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

