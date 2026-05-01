import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "../Style/payment.css";

const Payment = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [bookingStatus, setBookingStatus] = useState(""); 
    const { room, hotel, check_in, check_out, total_price, nights } = location.state || {};
    const [errorMessage, setErrorMessage] = useState("");
    const [step, setStep] = useState(2); 
    
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "", 
        numChildren: 0,
        hasPets: 0,
        specialRequests: "",
        
        method: "OMT", 
        cardName: "",
        cardNumber: "",
        expiry: "",
        cvc: ""
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };
    const isCardValid = () => {

    if (formData.method === "Whish" || formData.method === "OMT") return true;

    
    const { cardName, cardNumber, expiry, cvc } = formData;
    return (
        cardName.trim() !== "" &&
        cardNumber.length >= 16 && 
        expiry.includes("/") &&
        cvc.length >= 3
    );
};


    const handleMethodChange = (selectedMethod) => {
        setFormData({ ...formData, method: selectedMethod });
    };

   const handleFinalBooking = async () => {
  
    const { cardName, cardNumber, expiry, cvc, method, phone } = formData;

    if (method === "OMT") {
        if (!cardName || cardNumber.length < 16 || !expiry || cvc.length < 3) {
            alert("Please enter OMT details (Card Number must be 16 digits).");
            return; 
        }
    }
    if (!phone) {
        alert("Please enter your phone number.");
        return;
    }

    try {
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user) {
            alert("Please login first!");
            return;
        }
        
        const h_id = hotel?.hotel_id || room?.hotel_id;
        const finalPrice = (parseFloat(total_price) + 6.90).toFixed(2);

     
        const bookingData = {
            check_in: check_in,
            check_out: check_out,
            status: "confirmed", 
            num_children: parseInt(formData.numChildren) || 0,
            has_pets: parseInt(formData.hasPets) || 0,
            price: finalPrice,
            room_id: room?.room_id,
            hotel_id: h_id, 
            user_id: user?.user_id,
            telephone: formData.phone,
            offer_id: null,
            method: formData.method 
        };

      
        const res = await axios.post("http://localhost:5000/api/bookings", bookingData);
        
        if (res.status === 201 || res.status === 200) {
            setBookingStatus("done");
            alert("Payment Successful! Your booking is confirmed. ");
            navigate('/MyBookings');
        }
    } catch (err) {
        console.error("Booking/Payment Error:", err.response?.data || err.message);
        alert("Transaction Failed: " + (err.response?.data?.message || "Internal Server Error"));
    }
};
    if (!room) return <div className="no-data">No booking data found!</div>;

    return (
        <div className="booking-page-area">
          
            <div className="stepper-wrapper">
                <div className="step-item completed"><span>1</span><p>Your selection</p></div>
                <div className={`step-item ${step >= 2 ? "active" : ""}`}><span>2</span><p>Your details</p></div>
                <div className={`step-item ${step === 3 ? "active" : ""}`}><span>3</span><p>Finish booking</p></div>
            </div>

            <div className="payment-grid-layout">
                <div className="forms-column">
                {step === 2 ? (
                    <div className="luxury-card fade-in">
                        <h2 className="card-title">Guest Info</h2>
                        <div className="input-row">
                            <div className="field-group">
                                <label>First Name *</label>
                                <input name="firstName" placeholder="Emmily" onChange={handleInputChange} />
                            </div>
                            <div className="field-group">
                                <label>Last Name *</label>
                                <input name="lastName" placeholder="Morgan" onChange={handleInputChange} />
                            </div>
                        </div>
                        <div className="input-row">
                            <div className="field-group">
                                <label>Email Address *</label>
                                <input name="email" type="email" placeholder="example@gmail.com" onChange={handleInputChange} />
                            </div>
                            <div className="field-group">
                                <label>Phone Number * (Telephone)</label>
                                <input name="phone" placeholder="+961 00 000 000" onChange={handleInputChange} />
                            </div>
                        </div>
                        <div className="input-row">
                            <div className="field-group">
                                <label>Children</label>
                                <input name="numChildren" type="number" min="0" onChange={handleInputChange} />
                            </div>
                            <div className="field-group">
                                <label>Pets?</label>
                                <select name="hasPets" className="luxury-select" onChange={handleInputChange}>
                                    <option value="0">No Pets</option>
                                    <option value="1">Yes, with Pets</option>
                                </select>
                            </div>
                        </div>
                        <div className="field-group">
                            <label>Special Requests (optional)</label>
                            <textarea name="specialRequests" placeholder="Let the property know if there's anything..." onChange={handleInputChange}></textarea>
                        </div>
                        <button className="next-btn" onClick={() => setStep(3)}>Next step</button>
                    </div>
                ) : (
                    <div className="luxury-card fade-in">
                        <div className="payment-methods-icons">
                            <p>Payment methods (Selected: <strong>{formData.method}</strong>)</p>
                            <div className="icons-row">
                               
                                <div 
                                    className={`method-tag whish ${formData.method === 'Whish' ? 'active-method' : ''}`} 
                                    onClick={() => handleMethodChange('Whish')}
                                    style={{ cursor: 'pointer', border: formData.method === 'Whish' ? '2px solid #6441a5' : '1px solid #ddd' }}
                                >
                                    Whish
                                </div>
                                <div 
                                    className={`method-tag omt ${formData.method === 'OMT' ? 'active-method' : ''}`} 
                                    onClick={() => handleMethodChange('OMT')}
                                    style={{ cursor: 'pointer', border: formData.method === 'OMT' ? '2px solid #ffcc00' : '1px solid #ddd' }}
                                >
                                    OMT
                                </div>
                            </div>
                        </div>

                        <h2 className="card-title">Card details</h2>
                        <div className="field-group">
                            <label>Cardholder's name *</label>
                            <input name="cardName" placeholder="As printed on card" onChange={handleInputChange} />
                        </div>
                        <div className="field-group">
                            <label>Card number *</label>
                            <input name="cardNumber" placeholder="Seen on your card" onChange={handleInputChange} />
                        </div>
                        <div className="input-row">
                            <div className="field-group">
                                <label>Expiry *</label>
                                <input name="expiry" placeholder="MM/YY" onChange={handleInputChange} />
                            </div>
                            <div className="field-group">
                                <label>CVC *</label>
                                <input name="cvc" placeholder="CVC" onChange={handleInputChange} />
                            </div>
                        </div>
                        <div className="save-card">
                            <input type="checkbox" id="save" /> <label htmlFor="save">Save Card</label>
                        </div>
                        <div className="btn-actions">
                            <button className="back-link" onClick={() => setStep(2)}>Back</button>
                          <button 
    onClick={handleFinalBooking} 
    disabled={bookingStatus === "done" || !isCardValid()} 
    className={bookingStatus === "done" || !isCardValid() ? "btn-disabled" : "btn-primary"}
>
    {bookingStatus === "done" ? "Booking Confirmed" : "Confirm & Pay Now"}
</button>
                        </div>
                    </div>
                )}
                </div>

                <div className="summary-column">
                    <div className="summary-sticky-card">
                        <div className="hotel-brief">
                            <img src={`/image/${hotel?.hotel_image}`} alt="hotel" />
                            <div>
                                <h3>{hotel?.hotel_name}</h3>
                                <p className="location-text">Qammouaa Akkar</p>
                            </div>
                        </div>
                        <div className="check-box">
                            <div><label>Check-in</label><span>{check_in}</span></div>
                            <div className="v-line"></div>
                            <div><label>Check-out</label><span>{check_out}</span></div>
                        </div>
                        <div className="price-list">
                            <div className="line"><span>${room?.price} * {nights} nights</span><span>${total_price}</span></div>
                            <div className="line"><span>Tripto service fee</span><span>$2.20</span></div>
                            <div className="line"><span>Taxes</span><span>$4.70</span></div>
                            <hr />
                            <div className="line total"><strong>Total USD</strong><strong>${(total_price + 6.90).toFixed(2)}</strong></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Payment;