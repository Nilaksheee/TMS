



const userService = require("../services/user.service");
const { plazaExists } = require("../services/plaza.service");

const pool = require("../config/db");



exports.uploadUserPhoto = async (req, res) => {
  try {
    const actor = req.user;          
    const userId = req.params.id;    

    if (!req.file) {
      return res.status(400).json({
        status: false,
        message: "Image file is required"
      });
    }

    const imagePath = req.file.path;
    const embeddingJson = req.body.embedding_json || null;  // optional

    // Validate target user
    const target = await userService.findById(userId);
    if (!target) {
      return res.status(404).json({
        status: false,
        message: "User not found"
      });
    }

    // RBAC:
    // Admin → can upload for anyone
    // Plaza Manager → only upload for employees in their plaza
    if (actor.role === "plaza_manager") {
      if (target.plaza_id !== actor.plaza_id) {
        return res.status(403).json({
          status: false,
          message: "Not allowed to upload photo for this user"
        });
      }
    } 
    
    // Employee → only upload for themselves
    if (actor.role === "employee" && actor.id != userId) {
      return res.status(403).json({
        status: false,
        message: "Employees can upload their own photo only"
      });
    }

    const photoId = await userService.saveUserPhoto({
      user_id: userId,
      image_path: imagePath,
      embedding_json: embeddingJson
    });

    return res.json({
      status: true,
      message: "Photo uploaded successfully",
      data: { photo_id: photoId, user_id: userId, image_path: imagePath }
    });

  } catch (err) {
    console.error("UPLOAD PHOTO ERROR =>", err);
    return res.status(500).json({
      status: false,
      message: "Could not upload photo"
    });
  }
};


// =============================
// CREATE USER
// =============================
exports.createUser = async (req, res) => {
  try {
    const actor = req.user;

    let {
      name,
      email,
      password,
      plaza_id,
      role,
      employee_id,
      employee_code,
      department,
      designation,
      phone,
      dob,
      gender,
      joining_date,
      profile_image
    } = req.body;

    /* -----------------------------
       Basic Sanitization & Normalization
    --------------------------------*/
    name = name?.trim();
    email = email?.trim().toLowerCase();
    employee_id = employee_id?.trim();
    employee_code = employee_code?.trim();
    department = department?.trim();
    designation = designation?.trim();
    phone = phone?.trim();
    gender = gender?.trim().toLowerCase();
    profile_image = profile_image?.trim();

    /* -----------------------------
       Required Fields
    --------------------------------*/
    if (!name || !email || !password || !plaza_id || !role) {
      return res.status(400).json({
        status: false,
        message: "name, email, password, plaza_id, role are required"
      });
    }

    /* -----------------------------
       Email Validation
    --------------------------------*/
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ status: false, message: "Invalid email format" });
    }

    /* -----------------------------
       Password Strength
    --------------------------------*/
    if (password.length < 6) {
      return res.status(400).json({
        status: false,
        message: "Password must be at least 6 characters"
      });
    }

    /* -----------------------------
       Gender Enum Validation
    --------------------------------*/
    if (gender && !["male", "female", "other"].includes(gender)) {
      return res.status(400).json({
        status: false,
        message: "Gender must be male, female, or other"
      });
    }

    /* -----------------------------
       Date Validation (dob and joining_date)
    --------------------------------*/
    if (dob && isNaN(Date.parse(dob))) {
      return res.status(400).json({
        status: false,
        message: "Invalid dob format. Expected YYYY-MM-DD"
      });
    }

    if (joining_date && isNaN(Date.parse(joining_date))) {
      return res.status(400).json({
        status: false,
        message: "Invalid joining_date format. Expected YYYY-MM-DD"
      });
    }

    /* -----------------------------
       Validate Plaza by ID
    --------------------------------*/
    if (!(await plazaExists(plaza_id))) {
      return res.status(400).json({ status: false, message: "Invalid plaza_id" });
    }

    const actorRole = actor.role.toLowerCase();
    const newRole = role.toLowerCase();

    /* -----------------------------
       RBAC Rules
    --------------------------------*/
    if (actorRole === "admin") {
      if (!["plaza_manager", "employee"].includes(newRole)) {
        return res.status(400).json({
          status: false,
          message: "Admin can create only plaza_manager or employee"
        });
      }
    }

    if (actorRole === "plaza_manager") {
      if (newRole !== "employee") {
        return res.status(400).json({
          status: false,
          message: "Plaza manager can create employee only"
        });
      }

      if (actor.plaza_id != plaza_id) {
        return res.status(403).json({
          status: false,
          message: "Plaza manager cannot create user for another plaza"
        });
      }
    }

    if (!["admin", "plaza_manager"].includes(actorRole)) {
      return res.status(403).json({
        status: false,
        message: "Not allowed"
      });
    }

    /* -----------------------------
       Prevent users from injecting profile_image manually
       Real profile pic is uploaded via separate endpoint
    --------------------------------*/
    if (profile_image) {
      profile_image = null; // security enforcement
    }

    /* -----------------------------
       Create User
    --------------------------------*/
    const id = await userService.createUser({
      name,
      email,
      password,
      plaza_id,
      role: newRole,
      employee_id,
      employee_code,
      department,
      designation,
      phone,
      dob,
      gender,
      joining_date,
      profile_image
    });

    return res.json({
      status: true,
      message: "User created successfully",
      data: {
        user_id: id,
        name,
        email,
        role: newRole,
        plaza_id,
        employee_id,
        employee_code,
        department,
        designation,
        phone,
        dob,
        gender,
        joining_date
      }
    });

  } catch (e) {
    console.error("USER CREATE ERROR =>", e);

    if (e.code === "EMAIL_EXISTS") {
      return res.status(400).json({ status: false, message: "Email already exists" });
    }
    if (e.code === "EMPLOYEE_ID_EXISTS") {
      return res.status(400).json({ status: false, message: "employee_id already exists" });
    }
    if (e.code === "EMPLOYEE_CODE_EXISTS") {
      return res.status(400).json({ status: false, message: "employee_code already exists" });
    }

    return res.status(500).json({ status: false, message: "Could not create user" });
  }
};


// =============================
// GET EMPLOYEES
// =============================
exports.getEmployees = async (req, res) => {
  try {
    const actor = req.user;
    let employees;

    if (actor.role === "admin") {
      employees = await userService.getAllEmployees();
    } else if (actor.role === "plaza_manager") {
      employees = await userService.getEmployeesByPlaza(actor.plaza_id);
    } else {
      return res.status(403).json({
        status: false,
        message: "Not allowed"
      });
    }

    res.json({ status: true, data: employees });

  } catch (err) {
    console.error("GET EMPLOYEE LIST ERROR =>", err);
    res.status(500).json({
      status: false,
      message: "Could not fetch employees"
    });
  }
};

// =============================
// UPDATE USER
// =============================
exports.updateUser = async (req, res) => {
  try {
    const actor = req.user;
    const userId = req.params.id;

    const allowedFields = ["name", "phone", "department", "designation"];
    const update = {};

    allowedFields.forEach((key) => {
      if (req.body[key] !== undefined) {
        update[key] = req.body[key];
      }
    });

    if (!Object.keys(update).length) {
      return res.status(400).json({
        status: false,
        message: "Nothing to update",
      });
    }

    const target = await userService.findById(userId);
    if (!target) {
      return res.status(404).json({
        status: false,
        message: "User not found",
      });
    }

    /* ================= RBAC ================= */

    //  ADMIN: employee + plaza manager allowed
    if (actor.role === "admin") {
      if (target.role === "admin") {
        return res.status(403).json({
          status: false,
          message: "Admin cannot modify another admin",
        });
      }
    }

    //  PLAZA MANAGER: only own plaza employees
    else if (actor.role === "plaza_manager") {
      if (target.role !== "employee") {
        return res.status(403).json({
          status: false,
          message: "Plaza manager can update employees only",
        });
      }

      if (target.plaza_id != actor.plaza_id) {
        return res.status(403).json({
          status: false,
          message: "Not allowed for this plaza",
        });
      }
    }

    //  EMPLOYEE
    else {
      return res.status(403).json({
        status: false,
        message: "Not allowed",
      });
    }

    await userService.updateUser(userId, update);

    return res.json({
      success: true,
      status: true,
      message: "User updated successfully",
    });
  } catch (err) {
    console.error("UPDATE USER ERROR =>", err);
    return res.status(500).json({
      status: false,
      message: "Could not update user",
    });
  }
};



// =============================
// DELETE USER
// =============================
exports.toggleStatus = async (req, res) => {
  try {
    const actor = req.user;
    const userId = req.params.id;

    const target = await userService.findById(userId);
    if (!target) {
      return res.status(404).json({
        status: false,
        message: "User not found",
      });
    }

    /* ================= RBAC ================= */

    //  ADMIN: employee + plaza manager allowed
    if (actor.role === "admin") {
      if (target.role === "admin") {
        return res.status(403).json({
          status: false,
          message: "Cannot change admin status",
        });
      }
    }

    //  PLAZA MANAGER: only own plaza employees
    else if (actor.role === "plaza_manager") {
      if (target.role !== "employee") {
        return res.status(403).json({
          status: false,
          message: "Plaza manager can toggle employees only",
        });
      }

      if (target.plaza_id !== actor.plaza_id) {
        return res.status(403).json({
          status: false,
          message: "Not allowed for this plaza",
        });
      }
    }

    //  EMPLOYEE
    else {
      return res.status(403).json({
        status: false,
        message: "Not allowed",
      });
    }

    /* ================= TOGGLE ================= */

    const newStatus =
      target.status === "active" ? "inactive" : "active";

    await userService.updateUser(userId, { status: newStatus });

    return res.json({
      success: true,
      status: true,
      message: `User ${newStatus}`,
      user_status: newStatus,
    });
  } catch (err) {
    console.error("TOGGLE STATUS ERROR =>", err);
    return res.status(500).json({
      status: false,
      message: "Could not update status",
    });
  }
};








exports.listEmployees = async (req, res) => {
  try {
    const actor = req.user;
    let employees = [];

    if (actor.role === "admin") {
      employees = await userService.getAllEmployees();
    } else if (actor.role === "plaza_manager") {
      employees = await userService.getEmployeesByPlaza(actor.plaza_id);
    } else {
      return res.status(403).json({
        status: false,
        message: "Not allowed",
      });
    }

    res.json({
      status: true,
      data: employees,
    });
  } catch (err) {
    console.error("LIST EMPLOYEES ERROR =>", err);
    res.status(500).json({
      status: false,
      message: "Could not fetch employees",
    });
  }
};


