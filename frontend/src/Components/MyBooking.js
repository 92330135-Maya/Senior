import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaChild, FaDog, FaPhone, FaCalendarAlt, FaCheck, FaTimes } from "react-icons/fa";
import "../Style/MyBookings.css"; 

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    
    const user = JSON.parse(localStorage.getItem("user"));
    const isAdmin = user?.role === "admin";

    useEffect(() => {
      
        if (!user || !user.user_id) return;

        const url = isAdmin 
            ? "http://localhost:5000/api/admin/bookings" 
            : `http://localhost:5000/api/user-bookings/${user.user_id}`;

        axios.get(url)
            .then(res => {
                setBookings(res.data);
            })
            .catch(err => console.error("Error fetching bookings:", err));
            
    }, [user?.user_id, isAdmin]); 

    const updateStatus = async (id, newStatus) => {
        if (!window.confirm(`Are you sure you want to ${newStatus} this booking?`)) return;
        try {
            await axios.put(`http://localhost:5000/api/bookings/${id}/status`, { status: newStatus });
         
            setBookings(bookings.map(b => b.booking_id === id ? { ...b, status: newStatus } : b));
        } catch (err) {
            alert("Error updating status");
        }
    };

   
    if (!user) return <h2 style={{textAlign: 'center', marginTop: '50px'}}>Please Login to see your bookings.</h2>;

    return (
        <div className="bookings-page-container">
            <h2 className="page-title">{isAdmin ? "Check Room" : "My Bookings"}</h2>
            
            <div className="bookings-list">
                {bookings.length > 0 ? (
                    bookings.map((book) => (
                        <div key={book.booking_id} className="booking-card">
                            
                            <div className="booking-image-wrapper">
                                <img 
                                    src={`/room/${book.image_url || 'default.jpg'}`} 
                                    alt="Room" 
                                    onError={(e) => { e.target.src = "/room/default.jpg"; }} 
                                />
                            </div>
                            
                            <div className="booking-content">
                                <div className="booking-header">
                                    <div>
                                        <span className="hotel-name-tag">{book.name || "Tripto Partner"}</span>
                                        <h3>{isAdmin ? `Guest: ${book.user_name}` : `Room ${book.room_number}`}</h3>
                                    </div>
                                    <span className={`status-badge ${book.status}`}>
                                        {book.status}
                                    </span>
                                </div>

                                <div className="booking-body">
                                    <div className="date-info">
                                        <FaCalendarAlt className="icon-gold" />
                                        <span>{new Date(book.check_in).toLocaleDateString()} To {new Date(book.check_out).toLocaleDateString()}</span>
                                    </div>

                                    <div className="details-grid">
                                        <div className="detail-item">
                                            <FaChild />
                                            <span><strong>Children:</strong> {book.num_children}</span>
                                        </div>
                                        <div className="detail-item">
                                            <FaDog />
                                            <span><strong>Pets:</strong> {book.has_pets ? "Yes" : "No"}</span>
                                        </div>
                                        <div className="detail-item">
                                            <FaPhone />
                                            <span><strong>Contact:</strong> {book.telephone || "N/A"}</span>
                                        </div>
                                    </div>

                                    {isAdmin && book.status === "pending" && (
                                        <div className="admin-actions-area">
                                          
                                        </div>
                                    )}
                                </div>

                                <div className="booking-footer">
                                    <div className="price-section">
                                        <span className="price-label">Total Amount</span>
                                        <span className="price-value">${book.price}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="no-bookings">No bookings found.</p>
                )}
            </div>
        </div>
    );
};

export default MyBookings;