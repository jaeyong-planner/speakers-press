'use strict';
const {handlePublic} = require('../../lib/public-blog');
module.exports = (req, res) => handlePublic(req, res, 'sitemap');
