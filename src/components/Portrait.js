import React, { useState } from 'react';

const base = import.meta.env.BASE_URL;

const responsivePortrait = [256,480,800].map(width => `${base}media/bhavik-patel-${width}.webp ${width}w`).concat(`${base}media/bhavik-patel.webp 1086w`).join(', ');

export default function Portrait({ sizes = '(max-width: 809px) 27vw, 360px', ...props }) {
  const avatar = Number(props.width) <= 40;
  const [useJpeg, setUseJpeg] = useState(false);
  return <picture className="profile-picture">
    {!useJpeg && <source type="image/webp" srcSet={avatar ? base + 'media/bhavik-patel-96.webp' : responsivePortrait} sizes={avatar ? '36px' : sizes} />}
    <img {...props} onError={() => setUseJpeg(true)} src={base + 'Bhavik%20Patel%20Photo.jpeg'} />
  </picture>;
}
