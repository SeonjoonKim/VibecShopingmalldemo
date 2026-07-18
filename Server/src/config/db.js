const dns = require('dns');
const mongoose = require('mongoose');

const LOCAL_MONGODB_URI = 'mongodb://localhost:27017/shopingmall';

// Node가 시스템 DNS로 127.0.0.1만 쓰고 로컬 DNS 프록시가 꺼져 있으면
// mongodb+srv SRV 조회가 querySrv ECONNREFUSED로 실패함 → 공용 DNS로 폴백
const ensurePublicDnsForSrv = () => {
  const servers = dns.getServers();
  const onlyLoopback =
    servers.length > 0 && servers.every((s) => s === '127.0.0.1' || s === '::1');
  if (onlyLoopback) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    console.log('DNS: loopback resolver unavailable, using 8.8.8.8 / 1.1.1.1');
  }
};

const connectDB = async () => {
  const uri = process.env.MONGODB_ATLAS_URL || process.env.MONGODB_URI || LOCAL_MONGODB_URI;

  if (!uri) {
    throw new Error('MongoDB connection URI is not defined in environment variables');
  }

  if (uri.startsWith('mongodb+srv://')) {
    ensurePublicDnsForSrv();
  }

  await mongoose.connect(uri);
  console.log(
    process.env.MONGODB_ATLAS_URL
      ? 'MongoDB 연결 성공 (Atlas)'
      : 'MongoDB 연결 성공 (로컬)'
  );
};

module.exports = connectDB;
