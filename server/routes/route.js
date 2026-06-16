import express from "express";

import db from "../configs/db.js";
import cloudinary from "../libs/cloudinary.js";
import catchAsync from "../utils/catchAsync.js";
import { getDataUri } from "../utils/dataUri.js";

const router = express.Router();

router.post(
  "/",
  catchAsync(async (req, res) => {
    const { header, details, ratings, price } = req.body;

    if (!header || !details || ratings === undefined || price === undefined) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide all required fields: header, details, ratings, price",
      });
    }

    if (ratings < 0 || ratings > 5) {
      return res.status(400).json({
        success: false,
        message: "Ratings must be between 0 and 5",
      });
    }

    if (price < 0) {
      return res.status(400).json({
        success: false,
        message: "Price cannot be negative",
      });
    }

    let picture = null;

    if (req.file) {
      const fileUri = getDataUri(req.file);

      const cloudResponse = await cloudinary.uploader.upload(fileUri.content, {
        folder: "Demo/Product Pics",
        transformation: [
          { width: 200, height: 200, crop: "fill", gravity: "face" },
        ],
      });
      picture = cloudResponse.url;
    }

    const [result] = await db.execute(
      `INSERT INTO demo 
      (header, details, ratings, price, picture) 
      VALUES (?, ?, ?, ?, ?)`,
      [header, details, ratings, price, picture],
    );

    res.status(201).json({
      success: true,
      message: "Record created successfully",
      data: {
        id: result.insertId,
        header,
        details,
        ratings,
        price,
        picture,
      },
    });
  }),
);

const initializeTable = async () => {
  const connection = await db.getConnection();
  try {
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS demo (
        id INT AUTO_INCREMENT PRIMARY KEY,
        header VARCHAR(255) DEFAULT NULL,
        details TEXT DEFAULT NULL,
        ratings DECIMAL(3, 2) DEFAULT NULL,
        price DECIMAL(10, 2) DEFAULT NULL,
        picture VARCHAR(255) DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
  } catch (error) {
    console.error("Error initializing demo table:", error);
  } finally {
    connection.release();
  }
};

initializeTable();

router.get(
  "/",
  catchAsync(async (req, res) => {
    const [rows] = await db.execute(
      "SELECT * FROM demo ORDER BY created_at DESC",
    );
    res.status(200).json({
      success: true,
      data: rows,
    });
  }),
);

router.get(
  "/:id",
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const [rows] = await db.execute("SELECT * FROM demo WHERE id = ?", [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    res.status(200).json({
      success: true,
      data: rows[0],
    });
  }),
);

router.post(
  "/",
  catchAsync(async (req, res) => {
    const { header, details, ratings, price } = req.body;

    if (!header || !details || ratings === undefined || price === undefined) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide all required fields: header, details, ratings, price",
      });
    }

    if (ratings < 0 || ratings > 5) {
      return res.status(400).json({
        success: false,
        message: "Ratings must be between 0 and 5",
      });
    }

    if (price < 0) {
      return res.status(400).json({
        success: false,
        message: "Price cannot be negative",
      });
    }

    const [result] = await db.execute(
      "INSERT INTO demo (header, details, ratings, price) VALUES (?, ?, ?, ?)",
      [header, details, ratings, price],
    );

    res.status(201).json({
      success: true,
      message: "Record created successfully",
      data: {
        id: result.insertId,
        header,
        details,
        ratings,
        price,
      },
    });
  }),
);

router.put(
  "/:id",
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const { header, details, ratings, price } = req.body;

    // Check if record exists
    const [existing] = await db.execute("SELECT * FROM demo WHERE id = ?", [
      id,
    ]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    if (ratings !== undefined && (ratings < 0 || ratings > 5)) {
      return res.status(400).json({
        success: false,
        message: "Ratings must be between 0 and 5",
      });
    }

    if (price !== undefined && price < 0) {
      return res.status(400).json({
        success: false,
        message: "Price cannot be negative",
      });
    }

    const updates = [];
    const values = [];

    if (header !== undefined) {
      updates.push("header = ?");
      values.push(header);
    }
    if (details !== undefined) {
      updates.push("details = ?");
      values.push(details);
    }
    if (ratings !== undefined) {
      updates.push("ratings = ?");
      values.push(ratings);
    }
    if (price !== undefined) {
      updates.push("price = ?");
      values.push(price);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields to update",
      });
    }

    values.push(id);

    await db.execute(
      `UPDATE demo SET ${updates.join(", ")} WHERE id = ?`,
      values,
    );

    res.status(200).json({
      success: true,
      message: "Record updated successfully",
    });
  }),
);

router.delete(
  "/:id",
  catchAsync(async (req, res) => {
    const { id } = req.params;

    const [result] = await db.execute("DELETE FROM demo WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Record deleted successfully",
    });
  }),
);

export default router;
