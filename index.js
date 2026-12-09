
'use strict';

const express = require('express');
const cors = require('cors');
const dns = require('dns');

const app = express();

const urlDatabase = [];
let nextId = 1;

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static('public'));

app.get('/', function (req, res) {
  res.sendFile(__dirname + '/views/index.html');
});

app.post('/api/shorturl', function (req, res) {
  const submittedUrl = req.body.url;

  let parsedUrl;

  try {
    parsedUrl = new URL(submittedUrl);
  } catch (error) {
    return res.json({ error: 'invalid url' });
  }

  if (
    !['http:', 'https:'].includes(parsedUrl.protocol) ||
    !parsedUrl.hostname.includes('.')
  ) {
    return res.json({ error: 'invalid url' });
  }

  dns.lookup(parsedUrl.hostname, function (err) {
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    const existing = urlDatabase.find(
      item => item.original_url === parsedUrl.href
    );

    if (existing) {
      return res.json(existing);
    }

    const record = {
      original_url: parsedUrl.href,
      short_url: nextId++
    };

    urlDatabase.push(record);

    return res.json(record);
  });
});

app.get('/api/shorturl/:short_url', function (req, res) {
  const shortUrl = Number(req.params.short_url);

  const record = urlDatabase.find(
    item => item.short_url === shortUrl
  );

  if (!record) {
    return res.json({ error: 'No short URL found' });
  }

  return res.redirect(record.original_url);
});

const listener = app.listen(process.env.PORT || 3000, function () {
  console.log('Your app is listening on port ' + listener.address().port);
});
