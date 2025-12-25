require("dotenv").config();
const { User } = require("./src/models");

async function checkUserRole() {
    try {
        const users = await User.findAll({
            where: { email: ["gurudark00@gmail.com", "anggamy01@gmail.com"] },
            attributes: ["id", "email", "name", "role", "isVerified"]
        });

        console.log("📋 User Data:");
        users.forEach(user => {
            console.log(`\n  Email: ${user.email}`);
            console.log(`  Name: ${user.name}`);
            console.log(`  Role: ${user.role}`);
            console.log(`  Verified: ${user.isVerified}`);
        });

        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
}

checkUserRole();
