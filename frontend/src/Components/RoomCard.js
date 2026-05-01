import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios"; 
import {
  FaWifi,
  FaSmokingBan,
  FaWind,
  FaUsers,
  FaCoffee,
  FaBed,
} from "react-icons/fa";

const RoomCard = ({ rm, hotel_id, hotelData }) => {
  const navigate = useNavigate();
  const [currentImg, setCurrentImg] = useState(0);

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [nights, setNights] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  

  const [isAvailable, setIsAvailable] = useState(true);
  const [loadingAvailability, setLoadingAvailability] = useState(false);

  const images = rm.room_images
    ? Array.isArray(rm.room_images)
      ? rm.room_images
      : rm.room_images.split(",")
    : ["default.jpg"];

  useEffect(() => {
    if (checkIn && checkOut) {
      const start = new Date(checkIn);
      const end = new Date(checkOut);
      const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

      if (diff > 0) {
        setNights(diff);
        setTotalPrice(diff * rm.price);
      } else {
        setNights(0);
        setTotalPrice(0);
      }
    }
  }, [checkIn, checkOut, rm.price]);


  useEffect(() => {
    if (checkIn && checkOut && nights > 0) {
      setLoadingAvailability(true);
      axios.get(`http://localhost:5000/api/check-room-availability`, {
        params: { 
          room_id: rm.room_id, 
          check_in: checkIn, 
          check_out: checkOut 
        }
      })
      .then(res => {
        setIsAvailable(res.data.isAvailable);
        setLoadingAvailability(false);
      })
      .catch(err => {
        console.error("Error checking availability:", err);
        setLoadingAvailability(false);
      });
    } else {
      setIsAvailable(true); 
    }
  }, [checkIn, checkOut, nights, rm.room_id]);

  const handleReserve = () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      alert("Please login first!");
      return;
    }
    if (!checkIn || !checkOut || nights <= 0) {
      alert("Select valid dates!");
      return;
    }

    navigate("/payment", {
      state: {
        room: rm,          
        hotel: hotelData, 
        check_in: checkIn,
        check_out: checkOut,
        nights: nights,
        total_price: totalPrice
      }
    });
  };

  return (
    <div className="rm-c">
      <div className="rm-i">
        {images.length > 1 && (
          <>
            <button className="img-arrow left" onClick={() => setCurrentImg((prev) => (prev - 1 + images.length) % images.length)}>‹</button>
            <button className="img-arrow right" onClick={() => setCurrentImg((prev) => (prev + 1) % images.length)}>›</button>
          </>
        )}
        <img src={`/room/${images[currentImg]}`} alt="room" onError={(e) => (e.target.src = "/room/default.jpg")} />
      </div>

      <div className="rm-d">
        <div className="date-picker-right">
          <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
          <span>to</span>
          <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
        </div>

        <h4 className="rm-title">{rm.description}</h4>

        <div className="rm-basic-info">
          <div className="info-box"><FaBed /> {rm.type}</div>
          <div className="info-box"><FaUsers /> {rm.capacity} {rm.capacity > 1 ? "Persons" : "Person"}</div>
        </div>
        <h5 className="details-title">Amenities</h5>
        <div className="rm-fac-list">
          <div><FaCoffee /> Breakfast</div>
          <div><FaWifi /> Free WiFi</div>
          <div><FaWind /> AC</div>
          <div><FaSmokingBan /> Non-Smoking</div>
        </div>
      </div>

      <div className="divider"></div>

      <div className="rm-p">
        <div className="price-header"><span className="p-v">${rm.price}</span></div>
        <div className="total-calculation-area">
          {nights > 0 ? (
            <>
              <span className="nights-badge">{nights === 1 ? "1 Night" : `${nights} nights`}<br /></span>
              <h5> Total Price: ${totalPrice.toFixed(0)}</h5>
    
              {!isAvailable && <p className="not-avail-text" style={{color: 'red', fontSize: '12px'}}>Not available for these dates</p>}
              
              <button 
                className={`rs-b ${!isAvailable ? "disabled-btn" : ""}`} 
                onClick={handleReserve}
                disabled={!isAvailable || loadingAvailability}
              >
                {loadingAvailability ? "Checking..." : (isAvailable ? "Reserve Now" : "Reserved")}
              </button>
            </>
          ) : (
            <>
              <p>Select dates</p>
              <button className="rs-b" disabled style={{opacity: 0.5}}>Reserve</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomCard;