import React from "react";
import "./CompanyTicker.css";

const companies = [
    {
        name: "Tech Mahindra",
        logo: "https://upload.wikimedia.org/wikipedia/commons/5/5e/Logo-True-Colors-original.png",
    },
    {
        name: "Larsen & Toubro",
        logo: "https://img.etimg.com/thumb/msid-63281145,width-480,height-360,imgsize-11382,resizemode-75/logo.jpg",
    },
    {
        name: "Wipro",
        logo: "https://www.cyberark.com/wp-content/uploads/2019/12/logo-wipro.png",
    },
    {
        name: "Infosys",
        logo: "https://upload.wikimedia.org/wikipedia/commons/9/95/Infosys_logo.svg",
    },
    {
        name: "Tata Power",
        logo: "https://www.nbmcw.com/images/news/Tata-Power.jpg",
    },
    {
        name: "Tata Consultancy Services",
        logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgbjHKBzoFAznclFuJ7I8QFrQa7lcLO8TxQg&s",
    },
    {
        name: "JSW Steel",
        logo: "https://jswmi.in/jswm/storage/2020/04/jsw-logo-jv.png",
    },
    {
        name: "Toyota",
        logo: "https://i.pinimg.com/564x/24/fb/49/24fb4914c9e11c17478d1911073009b4.jpg",
    },
];

const CompanyTicker = () => {
    // Duplicate the companies array to create a seamless loop
    const tickerCompanies = [...companies, ...companies];

    return (
        <div className="marquee-container">
            <div className="marquee-content">
                {tickerCompanies.map((company, index) => (
                    <div className="logo-wrapper" key={index}>
                        <img
                            src={company.logo}
                            alt={company.name}
                            className="company-logo-ticker"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(company.name)}&background=random&color=fff&size=128`;
                                e.target.style.borderRadius = '8px';
                            }}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CompanyTicker;
