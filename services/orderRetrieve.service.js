import {sql} from "../db.js";


export const orderRetrieve = async() =>{
    try{
        const res = await sql `SELECT * FROM orders ORDER BY created_at DESC`;
        const orders = res.rows;

        return orders;

    }catch(error){
        console.error('Error executing query',error);
        return [];
    }

}