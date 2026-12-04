import React from 'react';

const base = import.meta.env.BASE_URL;

export default function Portrait(props) {
  return <picture className="profile-picture">
    <source type="image/webp" srcSet={base + 'media/bhavik-patel.webp'} />
    <img {...props} src={base + 'Bhavik%20Patel%20Photo.jpeg'} />
  </picture>;
}
