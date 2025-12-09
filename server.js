const express = require('express');
const path = require('path');
const app = express();
const fs = require('fs');
const port = 3000;

const dataFilePath = path.join(__dirname, 'data.json');
const personalFilePath = path.join(__dirname, 'personal.json');

const defaultPersonalData = [{
    "userName": null,
    "userEmail": null,
    "userAddress": null,
    "userState": null,
    "userCity": null,
    "userZipcode": null,
    "userCardNumber": null,
    "userCardExpiration": null,
    "userCardSecurityCode": null
}];


function initializeDataFiles() {
    console.log('Initializing data files...');

    try {
        fs.writeFileSync(personalFilePath, JSON.stringify(defaultPersonalData, null, 2), 'utf8');
        console.log('personal.json initialized successfully.');

    } catch (err) {
        console.error('Error writing default personal.json:', err);
    }

    try {
        const data = fs.readFileSync(dataFilePath, 'utf8');
        let items = JSON.parse(data);

        const resetItems = items.map(item => ({
            ...item,
            isMarked: false
        }));

        fs.writeFileSync(dataFilePath, JSON.stringify(resetItems, null, 2), 'utf8');
        console.log('data.json (isMarked status) reset successfully.');
    } catch (err) {
        console.error('Error resetting data.json isMarked status:', err);
    }
}

initializeDataFiles();


app.use(express.json());
app.use(express.static(__dirname));


app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/checkout', (req, res) => {
    res.sendFile(path.join(__dirname, 'checkout.html'));
});

app.get('/cart', (req, res) => {
    res.sendFile(path.join(__dirname, 'cart.html'));
});

app.get('/api/data', (req, res) => {
    res.sendFile(path.join(__dirname, 'data.json'));
});

app.put('/api/data/:id', (req, res) => {
    const targetId = parseInt(req.params.id, 10);
    const updatedItemData = req.body;

    fs.readFile(dataFilePath, 'utf8', (err, data) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Failed to read data file.' });
        }

        try {
            let items = JSON.parse(data);
            const itemIndex = items.findIndex(item => item.id === targetId);

            if (itemIndex === -1) {
                return res.status(404).json({ error: `Item with id ${targetId} not found.` });
            }

            items[itemIndex] = {...items[itemIndex],
                ...updatedItemData,
                id: targetId
            };

            fs.writeFile(dataFilePath, JSON.stringify(items, null, 2), 'utf8', (writeErr) => {
                if (writeErr) {
                    console.error(writeErr);
                    return res.status(500).json({ error: 'Failed to write data file.' });
                }
                res.json(items[itemIndex]);
            });

        } catch (parseErr) {
            console.error(parseErr);
            res.status(500).json({ error: 'Error parsing data file.' });
        }
    });
});

app.get('/api/personal', (req, res) => {
    res.sendFile(path.join(__dirname, 'personal.json'));
});

app.put('/api/personal', (req, res) => {
    const updatedPersonal = req.body;

    fs.readFile(personalFilePath, 'utf8', (err, personalData) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Failed to read personal file.' });
        }

        try {
            let items = JSON.parse(personalData);

            if (items.length === 0) {
                items = defaultPersonalData;
            }

            let personalRecord = items[0];

            items[0] = {...personalRecord,
                ...updatedPersonal
            };

            fs.writeFile(personalFilePath, JSON.stringify(items, null, 2), 'utf8', (writeErr) => {
                if (writeErr) {
                    console.error(writeErr);
                    return res.status(500).json({ error: 'Failed to write personal file.' });
                }
                res.json(items[0]);
            });

        } catch (parseErr) {
            console.error(parseErr);
            res.status(500).json({ error: 'Error parsing personal file.' });
        }
    });
});


app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});