import "dotenv/config";

import bcrypt from "bcrypt";
import sql from "mssql";
import { pool, poolConnect } from "./config/database.js";

const createAdmin = async () => {
    try {
        // 1. Kết nối Database
        await poolConnect;

        // 2. Lấy thông tin từ .env
        const username = process.env.ADMIN_USERNAME;
        const password = process.env.ADMIN_PASSWORD;

        if (!username || !password) {
            throw new Error('Thiếu ADMIN_USERNAME hoặc ADMIN_PASSWORD trong .env');
        }

        // 3. Kiểm tra username đã tồn tại chưa
        const existingUser = await pool.request()
            .input('Username', sql.VarChar(50), username)
            .query(`
                SELECT UserId
                FROM Users
                WHERE Username = @Username
            `);

        if (existingUser.recordset.length > 0) {
            console.log('Tài khoản đã tồn tại!');
            return;
        }

        // 4. Tìm Role Admin
        const roleResult = await pool.request()
            .input('RoleName', sql.VarChar(50), 'Admin')
            .query(`
                SELECT RoleId
                FROM Roles
                WHERE RoleName = @RoleName
            `);

        if (roleResult.recordset.length === 0) {
            throw new Error('Không tìm thấy Role Admin trong Database');
        }

        const roleId = roleResult.recordset[0].RoleId;

        // 5. Hash mật khẩu
        const passwordHash = await bcrypt.hash(password, 12);

        // 6. Tạo tài khoản
        await pool.request()
            .input('RoleId', sql.Int, roleId)
            .input('Username', sql.VarChar(50), username)
            .input('PasswordHash', sql.VarChar(255), passwordHash)
            .query(`
                INSERT INTO Users (
                    RoleId,
                    Username,
                    PasswordHash,
                    IsActive
                )
                VALUES (
                    @RoleId,
                    @Username,
                    @PasswordHash,
                    1
                )
            `);

        console.log('Tạo tài khoản Admin thành công!');
        console.log('Username:', username);

    } catch (error) {
        console.error('Lỗi tạo Admin:', error.message);
    } finally {
        await sql.close();
    }
};

createAdmin();