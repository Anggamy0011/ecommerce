require("dotenv").config();
const { User } = require("./src/models");
const bcrypt = require("bcryptjs");

async function checkAndResetPassword() {
  try {
    const user = await User.findOne({
      where: { email: "gurudark00@gmail.com" }
    });

    if (!user) {
      console.log("❌ User tidak ditemukan");
      process.exit(1);
    }

    console.log("✅ User ditemukan:");
    console.log("Email:", user.email);
    console.log("Is Verified:", user.is_verified);

    // Test berbagai kemungkinan password
    const testPasswords = [
      "gurudark00",
      "gurudark00gurudark00",
      "Guru Dark",
      "08123456789"
    ];
    
    console.log("\n🔐 Testing passwords:");
    let matchFound = false;
    for (const pwd of testPasswords) {
      const isMatch = await bcrypt.compare(pwd, user.password);
      console.log(`"${pwd}": ${isMatch ? "✅ MATCH" : "❌ NO MATCH"}`);
      if (isMatch) matchFound = true;
    }

    if (!matchFound) {
      console.log("\n⚠️ Tidak ada password yang match. Reset password ke 'gurudark00'...");
      const newPassword = await bcrypt.hash("gurudark00", 10);
      user.password = newPassword;
      await user.save();
      console.log("✅ Password berhasil direset ke: gurudark00");
    }

    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

checkAndResetPassword();
