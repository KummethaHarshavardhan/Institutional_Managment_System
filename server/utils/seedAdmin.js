import User from "../models/User.js";
import bcrypt from "bcryptjs";

const seedAdmin = async () => {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error("Admin environment variables are missing");
        }

        // Check whether admin already exists
        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            console.log("Admin account already exists:", email);
            return;
        }

        // Hash admin password
        const passwordHash = await bcrypt.hash(password, 12);

        // Create initial admin
        const admin = await User.create({
            name,
            email,
            passwordHash,
            role: "admin",
            status: "active",
            mustChangePassword: true
        });

        console.log("Initial Admin created successfully:", admin.email);

    } catch (error) {
        console.error("Admin initialization failed:", error.message);
        throw error;
    }
};

export default seedAdmin;