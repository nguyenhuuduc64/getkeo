import React from 'react';
import haLongImage from '../assets/anh1.jpg';
import caveImage from '../assets/anh2.jpg';
import floatingMarketImage from '../assets/anh3.jpg';
import daNangImage from '../assets/anh4.jpg';
import coastalImage from '../assets/anh5.webp';
import hoiAnImage from '../assets/anh6.jpeg';
import baNaHillsImage from '../assets/anh7.webp';
import baDenMountainImage from '../assets/anh8.jpg';
import northwestImage from '../assets/anh9.jpg';

const destinations = [
    { name: 'Vịnh Hạ Long', image: haLongImage, position: 'destination-tile-ha-long' },
    { name: 'Khám phá hang động', image: caveImage, position: 'destination-tile-cave' },
    { name: 'Chợ nổi miền Tây', image: floatingMarketImage, position: 'destination-tile-market' },
    { name: 'Đà Nẵng', image: daNangImage, position: 'destination-tile-da-nang' },
    { name: 'Biển miền Trung', image: coastalImage, position: 'destination-tile-coast' },
    { name: 'Phố cổ Hội An', image: hoiAnImage, position: 'destination-tile-hoi-an' },
    { name: 'Bà Nà Hills', image: baNaHillsImage, position: 'destination-tile-ba-na' },
    { name: 'Núi Bà Đen', image: baDenMountainImage, position: 'destination-tile-ba-den' },
    { name: 'Ruộng bậc thang Tây Bắc', image: northwestImage, position: 'destination-tile-northwest' },
];

export default function DestinationGallery() {
    return (
        <section aria-labelledby="destination-gallery-title" className="destination-gallery-section w-full px-4 py-12 sm:px-6 sm:py-16 xl:px-8">
            <div className="mx-auto w-full max-w-[1216px]">
                <div className="mb-7 text-center sm:mb-9">
                    <p className="text-sm text-slate-500">
                        Cùng nhóm lên lịch cho chuyến đi tiếp theo
                    </p>
                    <h2 id="destination-gallery-title" className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Khám phá điểm đến nổi bật
                    </h2>
                    <span className="mt-4 inline-flex border-b-2 border-brand px-1 pb-1 text-sm font-semibold text-brand">
                        Việt Nam
                    </span>
                </div>

                <div className="destination-gallery">
                    {destinations.map((destination) => (
                        <figure
                            key={destination.name}
                            className={`destination-tile ${destination.position} group`}
                        >
                            <img
                                src={destination.image}
                                alt=""
                                loading="lazy"
                                className="destination-tile-image"
                            />
                            <span className="destination-tile-overlay" aria-hidden="true" />
                            <figcaption className="destination-tile-title">
                                {destination.name}
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </div>
        </section>
    );
}
