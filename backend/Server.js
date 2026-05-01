import express from "express";
import mysql from "mysql";
import cors from "cors";
import bcrypt from "bcrypt"
const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "senior1",
});
//Login
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const Q = "SELECT * FROM user WHERE email = ?"; 

  db.query(Q, [email], async (err, data) => { 
    if (err) return res.status(500).json({ message: "Server Error" });

    if (data.length > 0) {
     
      const match = await bcrypt.compare(password, data[0].password);
      
      if (match) {
        const { password, ...userWithoutPassword } = data[0];
        return res.status(200).json(userWithoutPassword);
      } else {
        return res.status(401).json({ message: "Wrong email or password!" });
      }
    } else {
      return res.status(401).json({ message: "Wrong email or password!" });
    }
  });
});

// register

app.post("/register", async (req, res) => {
  const { name, email, password, phone, address, gender, birth_date } = req.body;
  
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  const Q = `INSERT INTO user (name, email, password, phone, address, gender, birth_date, role) 
             VALUES (?, ?, ?, ?, ?, ?, ?, 'user')`;
             
  const values = [name, email, hashedPassword, phone, address, gender, birth_date];

  db.query(Q, values, (err, data) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: "Email already exists!" });
      return res.status(500).json({ message: "Database Error" });
    }
    return res.status(200).json({ message: "User registered successfully!" });
  });});

//Hotel
app.get("/hotel", (req, res) => {
  const city = req.query.city;
  let Q = `
    SELECT 
      h.*, 
      a.city,
      COUNT(r.review_id) AS review_count,
      AVG(r.rating) AS average_rating,
      (SELECT comments FROM Review WHERE hotel_id = h.hotel_id LIMIT 1) AS rating_label,
      (SELECT image_url FROM Image WHERE hotel_id = h.hotel_id AND image_url LIKE 'img%' LIMIT 1) AS displayImage
    FROM Hotel h
    JOIN Address a ON h.address_id = a.address_id
    LEFT JOIN Review r ON h.hotel_id = r.hotel_id
  `;

  if (city) {
    Q += ` WHERE a.city LIKE ? 
   `;
  }

  Q += ` GROUP BY h.hotel_id`;

  db.query(Q, city ? [`%${city}%`] : [], (err, data) => {
    if (err) {
      console.error(err);
      return res.status(500).json(err);
    }

    const formattedData = data.map(h => ({
      ...h,
      rating: h.average_rating ? parseFloat(h.average_rating).toFixed(1) : "0.0",
      review_count: h.review_count || 0,
      rating_label: h.rating_label || "No comment"
    }));

    res.json(formattedData);
  });
});

// Hotel Details 
app.get("/hotel/:id", (req, res) => {
  const hotelId = req.params.id;

  const hotelQuery = `
    SELECT h.*, a.city,r.rating
    FROM Hotel h
    JOIN Address a ON h.address_id = a.address_id
    JOIN Review r ON h.hotel_id = r.hotel_id
    WHERE h.hotel_id = ?
    `;

  db.query(hotelQuery, [hotelId], (err, hotelData) => {
    if (err) return res.status(500).json(err);
    if (hotelData.length === 0) return res.status(404).json("Hotel not found");

    const imagesQuery = "SELECT image_url FROM Image WHERE hotel_id = ? AND room_id IS NULL";
    
    db.query(imagesQuery, [hotelId], (err, imagesData) => {
      if (err) return res.status(500).json(err);

  
      const roomsQuery = `
        SELECT r.*, GROUP_CONCAT(i.image_url) as room_images
        FROM Room r 
        LEFT JOIN Image i ON r.room_id = i.room_id 
        WHERE r.hotel_id = ?
        GROUP BY r.room_id`; 

      db.query(roomsQuery, [hotelId], (err, roomsData) => {
        if (err) return res.status(500).json(err);

       
        const processedRooms = roomsData.map(rm => ({
          ...rm,
          room_images: rm.room_images ? rm.room_images.split(',') : ['default.jpg']
        }));

        res.json({
          ...hotelData[0],
          images: imagesData,
          rooms: processedRooms 
        });
      });
    });
  });
});

//user and delete favorites
app.post("/toggle-favorite", (req, res) => {
    const { user_id, hotel_id } = req.body;
    const checkQ = "SELECT * FROM favorites WHERE user_id = ? AND hotel_id = ?";
    db.query(checkQ, [user_id, hotel_id], (err, result) => {
if (result.length > 0) {
db.query("DELETE FROM favorites WHERE user_id = ? AND hotel_id = ?", [user_id, hotel_id], (err, data) => {
    return res.json({ status: "removed" });
 });
} else {
           
 db.query("INSERT INTO favorites (user_id, hotel_id) VALUES (?, ?)", [user_id, hotel_id], (err, data) => {
  return res.json({ status: "added" });
            });
        }
    });
});
//get favorites
app.get("/my-favorites/:user_id", (req, res) => {
    const userId = req.params.user_id;
    const Q = `
        SELECT h.*, i.image_url AS image
        FROM hotel h 
        INNER JOIN favorites f ON h.hotel_id = f.hotel_id 
        LEFT JOIN image i ON h.hotel_id = i.hotel_id
        WHERE f.user_id = ?
        GROUP BY h.hotel_id
    `;
    
    db.query(Q, [userId], (err, data) => {
        if (err) {
            console.log("Database Error:", err);
            return res.status(500).json(err);
        }
        return res.status(200).json(data);
    });
});

//Reviews
app.get('/hotel-reviews/:id', (req, res) => {
    const hotelId = req.params.id;
    const sql = `
    SELECT 
        r.*, 
        u.name, 
        rm.media_url 
    FROM review r
    INNER JOIN user u ON r.user_id = u.user_id
    LEFT JOIN reviewmedia rm ON r.review_id = rm.review_id
    WHERE r.hotel_id = ?
    `;

    db.query(sql, [hotelId], (err, results) => {
        if (err) {
            console.error("Database Error:", err);
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

//admin delete
app.delete('/delete-hotel/:id', (req, res) => {
    const hotelId = req.params.id;

    const q1 = "DELETE FROM image WHERE hotel_id = ?";
    const q2 = "DELETE FROM Review WHERE hotel_id = ?";
    const q3 = "DELETE FROM hotel WHERE hotel_id = ?";
    
    db.query(q1, [hotelId], (err) => {

if (err) return res.status(500).json(err);

db.query(q2, [hotelId], (err) => {
 if (err) return res.status(500).json(err);
 db.query(q3, [hotelId], (err, result) => {
if (err) return res.status(500).json(err);
if (result.affectedRows === 0) {
 return res.status(404).json("Hotel not found");
}
 res.json("Hotel deleted successfully!");
            });
        });
    });
});
//Admin edit
app.put("/api/hotels/:id", (req, res) => {
    const { id } = req.params;
   
    const { name, description} = req.body;

    const sql = `
        UPDATE hotel 
        SET name = ?, description = ?
        WHERE hotel_id = ?
    `;

    db.query(sql, [name, description,  id], (err, result) => {
        if (err) {
            console.error("Database Error:", err);
            return res.status(500).json(err);
        }
        res.json({ message: "Hotel updated successfully!" });
    });
});

//Booking Room 
app.post("/api/bookings", (req, res) => {
    const { 
        check_in, check_out, status, num_children, has_pets, 
        price, room_id, hotel_id, user_id, telephone,
        method 
    } = req.body;

    const insertBookingSql = `
        INSERT INTO booking 
        (check_in, check_out, status, num_children, has_pets, price, room_id, hotel_id, user_id, telephone) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(insertBookingSql,
 [check_in, check_out, status, num_children, has_pets, price, room_id, hotel_id, user_id, telephone], 
 (err, result) => {
        if (err) return res.status(500).json(err);

        const newBookingId = result.insertId;

        const insertPaymentSql = `
            INSERT INTO Payment (method, payment_date, amount, status, booking_id)
            VALUES (?, NOW(), ?, 'Completed', ?)
        `;

        db.query(insertPaymentSql, [method || 'OMT', price, newBookingId], (err, payResult) => {
            if (err) {
                console.error("Payment Table Error:", err);
                return res.status(500).json({ message: "Booking saved, but payment record failed" });
            }
            
            res.status(201).json({ 
                message: "Booking and Payment confirmed successfully!",
                booking_id: newBookingId 
            });
        });
    });
});
//get booking user
app.get("/api/user-bookings/:user_id", (req, res) => {
    const userId = req.params.user_id;

    const sql = `
        SELECT b.*, r.room_number, h.name,
        (SELECT i.image_url FROM image i WHERE i.room_id = r.room_id LIMIT 1) AS image_url
        FROM booking b
        JOIN room r ON b.room_id = r.room_id
        JOIN hotel h ON b.hotel_id = h.hotel_id
        WHERE b.user_id = ?  
        ORDER BY b.booking_id DESC
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) return res.status(500).json(err);
        res.status(200).json(results);
    });
});
//booking hotel admin
app.get("/api/admin/bookings", (req, res) => {
    const sql = `
        SELECT 
            b.*, 
            r.room_number, 
            u.name as user_name,
             h.name,
            (SELECT i.image_url FROM image i WHERE i.room_id = r.room_id LIMIT 1) AS image_url
        FROM booking b
        JOIN room r ON b.room_id = r.room_id
        JOIN hotel h ON b.hotel_id=h.hotel_id
        JOIN user u ON b.user_id = u.user_id
        ORDER BY b.booking_id DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});


//exlpore section
app.get("/api/explore-media", (req, res) => {
    
    const sql = `
        SELECT 
            rm.*, 
            h.name as hotel_name, 
            r.rating 
        FROM reviewmedia rm
        LEFT JOIN Review r ON rm.review_id = r.review_id
        LEFT JOIN hotel h ON r.hotel_id = h.hotel_id
        LIMIT 4
    `;

    db.query(sql, (err, data) => {
        if (err) {
            console.error("Database Error:", err); 
            return res.status(500).json({ error: "Database query failed", details: err });
        }
        res.json(data);
    });
});
// availbal Roome
app.get("/api/check-room-availability", (req, res) => {
    const { room_id, check_in, check_out } = req.query;

   
    const sql = `
        SELECT (
            (SELECT room_quantity FROM room WHERE room_id = ?) - 
            (SELECT COUNT(*) FROM booking 
             WHERE room_id = ? 
             AND status = 'Confirmed' 
             AND NOT (check_out <= ? OR check_in >= ?))
        ) as available_now`;

    db.query(sql, [room_id, room_id, check_in, check_out], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json(err);
        }
        
     
        const isAvailable = result[0].available_now > 0;
        res.json({ isAvailable });
    });
});
app.listen(5000, 
  () => console.log("Backend running on port 5000")
);