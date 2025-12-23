import {sql} from "../db.js";

export const createProduct =async(data) =>{
    const {name,price,category,description,image_url} = data;

    // fallback to empty array if undefined
    const image_url_array = image_url || [];
    if (!name || !description || !price || !category || !image_url) {
        throw new Error("Missing required fields");
    }


    const result = await sql `
      INSERT INTO products (name,price,category,description,image_url)
      VALUES (${name},${price},${category},${description},${image_url_array})
      RETURNING *;


    `;
    return result[0];
};