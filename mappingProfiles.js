(function () {
    const cardFieldAliases = {
        idCode: ["idCode", "idNumber", "cardNumber", "cccd", "id_card_number"],
        oldIdCode: ["oldIdCode", "oldIdNumber", "cmnd", "old_id_code"],
        personName: ["personName", "fullName", "name", "hoTen"],
        dateOfBirth: ["dateOfBirth", "birthDate", "dob", "ngaySinh"],
        gender: ["gender", "sex", "gioiTinh"],
        nationality: ["nationality", "quocTich"],
        race: ["race", "ethnicity", "nation", "danToc"],
        religion: ["religion", "tonGiao"],
        originPlace: ["originPlace", "placeOfOrigin", "homeTown", "queQuan"],
        residencePlace: ["residencePlace", "placeOfResidence", "address", "noiThuongTru"],
        personalIdentification: ["personalIdentification", "identifyingCharacteristics", "dacDiemNhanDang"],
        issueDate: ["issueDate", "dateOfIssue", "ngayCap"],
        expiryDate: ["expiryDate", "dateOfExpiry", "expirationDate", "ngayHetHan"],
        wifeName: ["wifeName", "spouseName", "husbandName", "voChong"],
        fatherName: ["fatherName", "dadName", "tenBo"],
        motherName: ["motherName", "momName", "tenMe"]
    };

    const mappingProfiles = {
        default: {
            name: "Mặc định",
            mappings: {
                idCode: ["#txtID_CARD_NUMBER", "#idCode"],
                oldIdCode: ["#txtOLD_ID_CARD_NUMBER", "#oldIdCode"],
                personName: ["#txtFULLNAME", "#personName"],
                dateOfBirth: ["#txtBIRTH_DATE", "#dateOfBirth"],
                gender: [
                    "#txtGENDER",
                    "#gender",
                    {
                        selector: "#select2-cboGENDER_ID-container",
                        type: "select2"
                    },
                    "#cboGENDER_ID"
                ],
                nationality: ["#txtNATIONALITY", "#nationality"],
                race: ["#txtETHNICITY", "#race"],
                religion: ["#txtRELIGION", "#religion"],
                originPlace: ["#txtORIGIN_PLACE", "#originPlace"],
                residencePlace: [
                    "#txtRESIDENCE_PLACE",
                    "#residencePlace",
                    "[name='diaChiThuongTru']",
                    "[data-e2e='self-email-field']"
                ],
                personalIdentification: ["#txtPERSONAL_IDENTIFICATION", "#personalIdentification"],
                issueDate: [
                    "#txtISSUE_DATE",
                    "#issueDate",
                    "[data-aiot-field='issueDate']",
                    "[name='issueDate']",
                    "input[placeholder='dd/MM/yyyy']"
                ],
                expiryDate: ["#txtEXPIRY_DATE", "#expiryDate", "[name='expiryDate']"],
                wifeName: ["#txtSPOUSE_NAME", "#wifeName"],
                fatherName: ["#txtFATHER_NAME", "#fatherName"],
                motherName: ["#txtMOTHER_NAME", "#motherName"]
            }
        },
        aiotScreen: {
            name: "AIoT_IDScreen",
            mappings: {
                idCode: ["#idCode"],
                oldIdCode: ["#oldIdCode"],
                personName: ["#personName"],
                dateOfBirth: ["#dateOfBirth"],
                gender: ["#gender"],
                nationality: ["#nationality"],
                race: ["#race"],
                religion: ["#religion"],
                originPlace: ["#originPlace"],
                residencePlace: ["#residencePlace"],
                personalIdentification: ["#personalIdentification"],
                issueDate: ["#issueDate"],
                expiryDate: ["#expiryDate"],
                wifeName: ["#wifeName"],
                fatherName: ["#fatherName"],
                motherName: ["#motherName"]
            }
        },
        attributeExample: {
            name: "Theo thuộc tính",
            mappings: {
                gender: [
                    {
                        selector: "#select2-cboGENDER_ID-container",
                        type: "select2"
                    },
                    "#cboGENDER_ID"
                ],
                issueDate: [
                    "[data-aiot-field='issueDate']",
                    "[name='issueDate']",
                    "input[placeholder='dd/MM/yyyy']"
                ],
                residencePlace: [
                    "[name='diaChiThuongTru']",
                    "[data-e2e='self-email-field']"
                ]
            }
        }
    };

    const api = {
        cardFieldAliases,
        mappingProfiles
    };

    if (typeof globalThis !== "undefined") {
        globalThis.AIOT_AUTOFILL = api;
    }
})();
