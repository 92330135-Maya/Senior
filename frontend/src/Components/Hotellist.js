import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import RoomCard from './RoomCard';
import { FaHeart, FaTrash, FaEdit } from 'react-icons/fa'; 
import axios from 'axios';

function Hotellist({ 
  hotel_id, name, rating, review_count, description, phone, city, 
  image, displayImage, rating_label, location_url, rooms, isAdmin, onDelete ,onEdit, average_rating
}) {
  
  const [isFavorite, setIsFavorite] = useState(false);
  const user = JSON.parse(localStorage.getItem("user"));
//favorites user
  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      alert("Please login to add to favorites!");
      return;
    }
    try {
      await axios.post("http://localhost:5000/toggle-favorite", {
        user_id: user.user_id,
        hotel_id: hotel_id
      });
   
      setIsFavorite(!isFavorite);
    } catch (err) {
      console.log("Error in favorite:", err);
    }
  };

{/*Admin delete */}
  const handleDelete = async (e) => {
    e.preventDefault(); 
    e.stopPropagation(); 
    if (window.confirm(`Are you sure you want to delete ${name}?`)) {
      try {
        await axios.delete(`http://localhost:5000/delete-hotel/${hotel_id}`);
        onDelete(hotel_id); 
      } catch (err) {
        alert("Error deleting hotel");
      }
    }
  };

  return (
    <Link to={`/hotel/${hotel_id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
      <div className={`hotel-card ${isAdmin ? 'admin-hotel-style' : 'user-hotel-style'}`}>
        
        <div className="image-section">
          <img src={`/image/${image || displayImage}`} alt={name} />
          
          {!isAdmin && (
            <div 
              className="heart-badge" 
              onClick={handleFavorite}
              style={{ color: isFavorite ? 'red' : 'black' }}
            >
              <FaHeart />
            </div>
            
          )}
        </div>
        
        <div className="info-section">
          <div className="rating-container">
            <span className="rating-score">{rating}</span>
            <span className="rating-label">{rating_label}</span>
            <span className="review-count">{review_count} Reviews</span>
          </div>
          
          <h3 className="hotel-title">{name}</h3>
          <p className="hotel-desc">{description} in {city}</p>
          
          <div className="rooms-container">
            {rooms && rooms.map((room) => (
              <RoomCard key={room.room_id} rm={room} />
            ))}
          </div>

        {/*admin only , delete + edit + user button show map*/}
{isAdmin ? (
  <div className="admin-actions-zone">
    <button 
      className="edit-btn" 
      onClick={(e) => {
        e.preventDefault(); 
        e.stopPropagation(); 
        onEdit();
      }}
    >
      <FaEdit /> Edit Info
    </button>
    
    <button className="delete-btn" onClick={handleDelete}>
      <FaTrash /> Delete Hotel
    </button>
  </div>
) : (
            <button 
              className="map-button" 
              onClick={(e) => { 
                e.preventDefault();  
                e.stopPropagation(); 
                if (location_url) window.open(location_url, '_blank');
              }}
            >
              Show in map
            </button>
          )}

          <p className="call-info">Call us: {phone}</p>
        </div>
      </div>
    </Link>
  );
}

export default Hotellist;