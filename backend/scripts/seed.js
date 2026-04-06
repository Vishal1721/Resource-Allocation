require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("../config/db");

const Course = require("../models/Course");
const Faculty = require("../models/Faculty");
const Room = require("../models/Room");
const Subject = require("../models/Subject");
const TimeSlot = require("../models/TimeSlot");
const Timetable = require("../models/Timetable");
const User = require("../models/User");

async function upsertCourse(name, semester) {
  return Course.findOneAndUpdate(
    { name },
    { name, semester, subjects: [] },
    { new: true, upsert: true },
  );
}

async function upsertFaculty(name, department) {
  return Faculty.findOneAndUpdate(
    { name },
    { name, department, subjects: [], availability: [] },
    { new: true, upsert: true },
  );
}

async function upsertRoom(room_number, room_type, capacity, department) {
  return Room.findOneAndUpdate(
    { room_number },
    { room_number, room_type, capacity, department },
    { new: true, upsert: true },
  );
}

async function upsertTimeSlot(day, start_time, end_time) {
  return TimeSlot.findOneAndUpdate(
    { day, start_time, end_time },
    { day, start_time, end_time },
    { new: true, upsert: true },
  );
}

async function runSeed() {
  await connectDB();

  const courses = {
    cseSem5: await upsertCourse("B.Tech CSE", 5),
    eceSem3: await upsertCourse("B.Tech ECE", 3),
  };

  const faculties = {
    priya: await upsertFaculty("Dr. Priya Sharma", "CSE"),
    arun: await upsertFaculty("Prof. Arun Verma", "ECE"),
  };

  const rooms = {
    a101: await upsertRoom("A-101", "classroom", 60, "CSE"),
    lab204: await upsertRoom("LAB-204", "lab", 40, "ECE"),
  };

  const slots = {
    monMorning: await upsertTimeSlot("Monday", "09:00", "10:00"),
    tueMorning: await upsertTimeSlot("Tuesday", "10:00", "11:00"),
    wedMorning: await upsertTimeSlot("Wednesday", "11:00", "12:00"),
    thuMorning: await upsertTimeSlot("Thursday", "09:00", "10:00"),
  };

  const subjects = {
    dsa: await Subject.findOneAndUpdate(
      { code: "CS301" },
      {
        name: "Data Structures",
        code: "CS301",
        faculty: faculties.priya._id,
        course: courses.cseSem5._id,
        priority: "HIGH",
        required_hours: 4,
      },
      { new: true, upsert: true },
    ),
    os: await Subject.findOneAndUpdate(
      { code: "CS302" },
      {
        name: "Operating Systems",
        code: "CS302",
        faculty: faculties.priya._id,
        course: courses.cseSem5._id,
        priority: "MEDIUM",
        required_hours: 3,
      },
      { new: true, upsert: true },
    ),
    dld: await Subject.findOneAndUpdate(
      { code: "EC201" },
      {
        name: "Digital Logic Design",
        code: "EC201",
        faculty: faculties.arun._id,
        course: courses.eceSem3._id,
        priority: "HIGH",
        required_hours: 4,
      },
      { new: true, upsert: true },
    ),
  };

  await Course.findByIdAndUpdate(courses.cseSem5._id, {
    subjects: [subjects.dsa._id, subjects.os._id],
  });
  await Course.findByIdAndUpdate(courses.eceSem3._id, {
    subjects: [subjects.dld._id],
  });

  await Faculty.findByIdAndUpdate(faculties.priya._id, {
    subjects: [subjects.dsa._id, subjects.os._id],
    availability: [
      slots.monMorning._id,
      slots.tueMorning._id,
      slots.wedMorning._id,
    ],
  });
  await Faculty.findByIdAndUpdate(faculties.arun._id, {
    subjects: [subjects.dld._id],
    availability: [slots.monMorning._id, slots.thuMorning._id],
  });

  const timetableRows = [
    {
      faculty: faculties.priya._id,
      subject: subjects.dsa._id,
      course: courses.cseSem5._id,
      room: rooms.a101._id,
      timeslot: slots.monMorning._id,
      date: new Date("2026-04-06"),
    },
    {
      faculty: faculties.priya._id,
      subject: subjects.os._id,
      course: courses.cseSem5._id,
      room: rooms.a101._id,
      timeslot: slots.tueMorning._id,
      date: new Date("2026-04-07"),
    },
    {
      faculty: faculties.arun._id,
      subject: subjects.dld._id,
      course: courses.eceSem3._id,
      room: rooms.lab204._id,
      timeslot: slots.thuMorning._id,
      date: new Date("2026-04-09"),
    },
  ];

  for (const row of timetableRows) {
    await Timetable.findOneAndUpdate(
      {
        faculty: row.faculty,
        room: row.room,
        timeslot: row.timeslot,
        date: row.date,
      },
      row,
      { upsert: true, new: true },
    );
  }

  const adminHash = await bcrypt.hash("admin123", 10);
  const facultyHash = await bcrypt.hash("faculty123", 10);
  const studentHash = await bcrypt.hash("student123", 10);

  await User.findOneAndUpdate(
    { username: "admin1" },
    { username: "admin1", password: adminHash, role: "admin" },
    { upsert: true, new: true },
  );

  await User.findOneAndUpdate(
    { username: "teacher1" },
    {
      username: "teacher1",
      password: facultyHash,
      role: "faculty",
      faculty: faculties.priya._id,
    },
    { upsert: true, new: true },
  );

  await User.findOneAndUpdate(
    { username: "teacher2" },
    {
      username: "teacher2",
      password: facultyHash,
      role: "faculty",
      faculty: faculties.arun._id,
    },
    { upsert: true, new: true },
  );

  await User.findOneAndUpdate(
    { username: "student1" },
    {
      username: "student1",
      password: studentHash,
      role: "student",
      course: courses.cseSem5._id,
      canViewTimetable: true,
    },
    { upsert: true, new: true },
  );

  await User.findOneAndUpdate(
    { username: "student2" },
    {
      username: "student2",
      password: studentHash,
      role: "student",
      course: courses.eceSem3._id,
      canViewTimetable: true,
    },
    { upsert: true, new: true },
  );

  console.log("Seed complete.");
  console.log("Login users created/updated:");
  console.log("- admin1 / admin123 (admin)");
  console.log("- teacher1 / faculty123 (faculty)");
  console.log("- teacher2 / faculty123 (faculty)");
  console.log("- student1 / student123 (student)");
  console.log("- student2 / student123 (student)");

  await mongoose.connection.close();
}

runSeed().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.connection.close();
  process.exit(1);
});
