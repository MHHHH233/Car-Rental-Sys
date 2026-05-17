import {
    FooterCopyright,
    FooterIcon,
    FooterLink,
    FooterLinkGroup,
    FooterTitle,
  } from "flowbite-react";
  import { BsInstagram, BsFacebook, BsTiktok, BsEnvelope, BsTelephone } from "react-icons/bs";
  import { useState, useEffect } from "react";
  
  const Footers = () => {
    const [socialMedia, setSocialMedia] = useState({
      instagram: '',
      facebook: '',
      email: '',
      phoneNumber: '',
      tiktok: ''
    });

    useEffect(() => {
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || '';
      fetch(`${BASE_URL}/api/social-media`)
        .then(res => res.json())
        .then(data => {
          if (data.data) {
            setSocialMedia(data.data);
          }
        })
        .catch(err => console.error("Error fetching social media data:", err));
    }, []);

    return (
      <div className="bg-black text-white lg:pt-[100px] pb-[100px] p-10 rounded-none mt-[100px] lg:mt-[200px]">
        <div className="w-full">
          <div className="grid w-full justify-between lg:px-10 sm:flex sm:justify-between md:flex md:grid-cols-1 gap-y-10 pb-10">
            <div>
              <div className="py-2 mb-5 font-bold text-[18px] lg:text-[24px]"><h1>Rent a Ride</h1></div>
              {socialMedia.phoneNumber && (
                <div className="text-gray-400 flex items-center gap-2 mb-2">
                  <BsTelephone /> {socialMedia.phoneNumber}
                </div>
              )}
              {socialMedia.email && (
                <div className="text-gray-400 flex items-center gap-2">
                  <BsEnvelope /> {socialMedia.email}
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-8 sm:mt-4 sm:grid-cols-3 sm:gap-6">
              <div>
                <FooterTitle title="about" className="text-justify" />
                <FooterLinkGroup col>
                  <FooterLink href="#">Rent a Ride</FooterLink>
                  <FooterLink href="#">Car rental</FooterLink>
                </FooterLinkGroup>
              </div>
              <div>
                <FooterTitle title="Follow us" className="text-justify" />
                <FooterLinkGroup col>
                  {socialMedia.instagram && <FooterLink href={socialMedia.instagram}>Instagram</FooterLink>}
                  {socialMedia.facebook && <FooterLink href={socialMedia.facebook}>Facebook</FooterLink>}
                  {socialMedia.tiktok && <FooterLink href={socialMedia.tiktok}>TikTok</FooterLink>}
                </FooterLinkGroup>
              </div>
              <div>
                <FooterTitle title="Legal" className="text-justify" />
                <FooterLinkGroup col>
                  <FooterLink href="#">Privacy Policy</FooterLink>
                  <FooterLink href="#">Terms &amp; Conditions</FooterLink>
                </FooterLinkGroup>
              </div>
            </div>
          </div>
          <hr className="pt-10 lg:m-10 lg:px-10" />
          <div className="w-full sm:flex sm:items-center sm:justify-between lg:px-10">
            <FooterCopyright href="#" by="Rent a Ride" year={new Date().getFullYear()} />
            <div className="mt-4 flex space-x-6 sm:mt-0 sm:justify-center">
              {socialMedia.facebook && <FooterIcon href={socialMedia.facebook} icon={BsFacebook} />}
              {socialMedia.instagram && <FooterIcon href={socialMedia.instagram} icon={BsInstagram} />}
              {socialMedia.tiktok && <FooterIcon href={socialMedia.tiktok} icon={BsTiktok} />}
              {socialMedia.email && <FooterIcon href={`mailto:${socialMedia.email}`} icon={BsEnvelope} />}
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  export default Footers;