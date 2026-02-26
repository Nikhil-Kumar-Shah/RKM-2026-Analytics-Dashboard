// sample header only; actual registration data should be loaded from
// sanitized CSV files in the `dataset` directory. Phone numbers and email
// addresses are stripped – only the `Domain` column remains.
export const registrationDataCSV = `Timestamp,Full Name (as per IITM records),Your Gender,Your age,House Affiliation,Select the City You Will Participate In,Select the Sport You Want to Participate In,Preferred participation Type in Badminton,Preferred Role in Cricket,Emergency Contact - Full Name,Emergency Contact - Relationship with You?,Do you have any medical condition or injury that the organizers should be aware of?,If Yes, please specify,Declaration & Consent,Media Consent,Domain
`;

// attendance data is sensitive – sample header only and no personal fields.
export const attendanceDataCSV = `City,Timestamp,Full Name (as per IITM records),Gender,Sport Participated In,Declaration,Time of Reporting (approx.),Domain
`;
