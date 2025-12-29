

// const authService = require("../services/auth.service");

// /* ===================== LOGIN ===================== */
// async function login(req, res) {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({
//         status: false,
//         message: "email and password required",
//       });
//     }

//     const result = await authService.login(email, password);

//     if (!result) {
//       return res.status(401).json({
//         status: false,
//         message: "invalid credentials",
//       });
//     }

//     // 🔒 sanitize user before sending
//     const safeUser = {
//       id: result.user.id,
//       email: result.user.email,
//       name: result.user.name,
//       role: result.user.role,
//     };

//     if (result.user.role === "plaza_manager") {
//       safeUser.plaza_id = result.user.plaza_id;
//     }

//     res.json({
//       status: true,
//       data: {
//         user: safeUser,
//         accessToken: result.accessToken,
//         refreshToken: result.refreshToken,
//         expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "25m",
//       },
//     });
//   } catch (err) {
//     console.error("login err", err);
//     res.status(500).json({
//       status: false,
//       message: "internal_error",
//     });
//   }
// }

// /* ===================== REFRESH ===================== */
// async function refresh(req, res) {
//   try {
//     const { refreshToken } = req.body;

//     if (!refreshToken) {
//       return res.status(400).json({
//         status: false,
//         message: "refreshToken required",
//       });
//     }

//     const result = await authService.refresh(refreshToken);

//     res.json({
//       status: true,
//       data: {
//         accessToken: result.accessToken,
//         refreshToken: result.refreshToken,
//       },
//     });
//   } catch (err) {
//     console.error("refresh err", err);
//     res.status(401).json({
//       status: false,
//       message: "invalid_refresh_token",
//     });
//   }
// }

// /* ===================== LOGOUT ===================== */
// async function logout(req, res) {
//   try {
//     const { refreshToken } = req.body;

//     if (!refreshToken) {
//       return res.status(400).json({
//         status: false,
//         message: "refreshToken required",
//       });
//     }

//     await authService.logout(refreshToken);

//     res.json({
//       status: true,
//       data: { ok: true },
//     });
//   } catch (err) {
//     console.error("logout err", err);
//     res.status(500).json({
//       status: false,
//       message: "internal_error",
//     });
//   }
// }

// /* ===================== ME ===================== */
// async function me(req, res) {
//   const user = req.user;

//   // 🔥 role-based clean response
//   const responseUser = {
//     id: user.id,
//     email: user.email,
//     name: user.name,
//     role: user.role,
//   };

//   // ✅ ONLY plaza_manager gets plaza_id
//   if (user.role === "plaza_manager") {
//     responseUser.plaza_id = user.plaza_id;
//   }

//   res.json({
//     status: true,
//     data: responseUser,
//   });
// }


// // forgote password

// import nodemailer from "nodemailer";
// import User from "../models/User.js";

// export const forgotPassword = async (req, res) => {
//   try {
//     const { email } = req.body;

//     if (!email) {
//       return res.status(400).json({
//         success: false,
//         message: "Email is required",
//       });
//     }

//     const user = await User.findOne({ email });
//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "Email not registered",
//       });
//     }

//     const otp = Math.floor(100000 + Math.random() * 900000);
//     const expiry = Date.now() + 10 * 60 * 1000;

//     user.reset_otp = otp;
//     user.reset_otp_expiry = expiry;
//     await user.save();

//     const transporter = nodemailer.createTransport({
//       service: "gmail",
//       auth: {
//         user: process.env.MAIL_USER,
//         pass: process.env.MAIL_PASS,
//       },
//     });

//     await transporter.sendMail({
//       from: `"HRM App" <${process.env.MAIL_USER}>`,
//       to: email,
//       subject: "Password Reset OTP",
//       html: `
//         <h3>Password Reset Request</h3>
//         <p>Your OTP is:</p>
//         <h1>${otp}</h1>
//         <p>Valid for 10 minutes</p>
//       `,
//     });

//     res.json({
//       success: true,
//       message: "OTP sent to email",
//     });
//   } catch (err) {
//     console.error("FORGOT PASSWORD ERROR:", err);
//     res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };

// // reset password
// import bcrypt from "bcryptjs";
// import User from "../models/User.js";

// export const resetPassword = async (req, res) => {
//   try {
//     const { email, otp, newPassword } = req.body;

//     //  basic validation
//     if (!email || !otp || !newPassword) {
//       return res.status(400).json({
//         success: false,
//         message: "All fields are required",
//       });
//     }

//     if (newPassword.length < 6) {
//       return res.status(400).json({
//         success: false,
//         message: "Password must be at least 6 characters",
//       });
//     }

//     const user = await User.findOne({ email });
//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found",
//       });
//     }

//     // OTP validation
//     if (
//       user.reset_otp !== Number(otp) ||
//       !user.reset_otp_expiry ||
//       Date.now() > user.reset_otp_expiry
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid or expired OTP",
//       });
//     }

//     //  hash new password
//     const hashedPassword = await bcrypt.hash(newPassword, 10);

//     user.password = hashedPassword;
//     user.reset_otp = null;
//     user.reset_otp_expiry = null;

//     await user.save();

//     return res.json({
//       success: true,
//       message: "Password reset successful",
//     });
//   } catch (err) {
//     console.error("RESET PASSWORD ERROR:", err);
//     return res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };


// module.exports = {
//   login,
//   refresh,
//   logout,
//   me,
//   resetPassword,
//   forgotPassword,
// };




const authService = require("../services/auth.service");
const nodemailer = require("nodemailer");
const bcrypt = require("bcryptjs");
const db = require("../config/db");

/* ===================== LOGIN ===================== */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: false,
        message: "email and password required",
      });
    }

    const result = await authService.login(email, password);

    if (!result) {
      return res.status(401).json({
        status: false,
        message: "invalid credentials",
      });
    }

    const safeUser = {
      id: result.user.id,
      email: result.user.email,
      name: result.user.name,
      role: result.user.role,
    };

    if (result.user.role === "plaza_manager") {
      safeUser.plaza_id = result.user.plaza_id;
    }

    res.json({
      status: true,
      data: {
        user: safeUser,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "25m",
      },
    });
  } catch (err) {
    console.error("login err", err);
    res.status(500).json({
      status: false,
      message: "internal_error",
    });
  }
}

/* ===================== REFRESH ===================== */
async function refresh(req, res) {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        status: false,
        message: "refreshToken required",
      });
    }

    const result = await authService.refresh(refreshToken);

    res.json({
      status: true,
      data: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      },
    });
  } catch (err) {
    console.error("refresh err", err);
    res.status(401).json({
      status: false,
      message: "invalid_refresh_token",
    });
  }
}

/* ===================== LOGOUT ===================== */
async function logout(req, res) {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        status: false,
        message: "refreshToken required",
      });
    }

    await authService.logout(refreshToken);

    res.json({
      status: true,
      data: { ok: true },
    });
  } catch (err) {
    console.error("logout err", err);
    res.status(500).json({
      status: false,
      message: "internal_error",
    });
  }
}

/* ===================== ME ===================== */
async function me(req, res) {
  const user = req.user;

  const responseUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };

  if (user.role === "plaza_manager") {
    responseUser.plaza_id = user.plaza_id;
  }

  res.json({
    status: true,
    data: responseUser,
  });
}


/* ===================== FORGOT PASSWORD ===================== */
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        status: false,
        message: "Email is required",
      });
    }

    const [users] = await db.query(
      "SELECT id FROM users WHERE email=?",
      [email]
    );

    if (!users.length) {
      return res.status(404).json({
        status: false,
        message: "Email not registered",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);
    const expiry = Date.now() + 10 * 60 * 1000; // 10 min

    await db.query(
      "UPDATE users SET reset_otp=?, reset_otp_expiry=? WHERE email=?",
      [otp, expiry, email]
    );

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"HRM App" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Password Reset OTP",
      html: `
        <h3>Password Reset Request</h3>
        <h1>${otp}</h1>
        <p>This OTP is valid for 10 minutes</p>
      `,
    });

    res.json({
      status: true,
      message: "OTP sent to email",
    });
  } catch (err) {
    console.error("FORGOT PASSWORD ERROR:", err);
    res.status(500).json({
      status: false,
      message: "internal_error",
    });
  }
}

/* ===================== RESET PASSWORD ===================== */
async function resetPassword(req, res) {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        status: false,
        message: "All fields required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        status: false,
        message: "Password must be at least 6 characters",
      });
    }

    const [users] = await db.query(
      "SELECT reset_otp, reset_otp_expiry FROM users WHERE email=?",
      [email]
    );

    if (!users.length) {
      return res.status(404).json({
        status: false,
        message: "User not found",
      });
    }

    const user = users[0];

    if (
      user.reset_otp !== Number(otp) ||
      Date.now() > user.reset_otp_expiry
    ) {
      return res.status(400).json({
        status: false,
        message: "Invalid or expired OTP",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.query(
      "UPDATE users SET password_hash=?, reset_otp=NULL, reset_otp_expiry=NULL WHERE email=?",
      [hashedPassword, email]
    );

    res.json({
      status: true,
      message: "Password reset successful",
    });
  } catch (err) {
    console.error("RESET PASSWORD ERROR:", err);
    res.status(500).json({
      status: false,
      message: "internal_error",
    });
  }
}

/* ===================== EXPORT ===================== */
module.exports = {
  login,
  refresh,
  logout,
  me,
  forgotPassword,
  resetPassword,
};
