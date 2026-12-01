
import ipaddr from "ipaddr.js";

// ========================================
// NORMALIZE IP
// ========================================

export const normalizeIp = (ip) => {
  if (!ip || typeof ip !== "string") {
    return null;
  }

  try {
    return ipaddr
      .process(ip.trim())
      .toString();

  } catch {
    return null;
  }
};

// ========================================
// GET CLIENT IP
// ========================================

export const getClientIp = (req) => {
  return normalizeIp(req.ip);
};

// ========================================
// VERIFY PUBLIC IP
// ========================================

const verifyPublicIp = (clientIp) => {
  if (!clientIp) {
    return false;
  }

  const allowedIps = (
    process.env.ROOTS_ALLOWED_PUBLIC_IPS || ""
  )
    .split(",")
    .map(normalizeIp)
    .filter(Boolean);

  return allowedIps.includes(clientIp);
};

// ========================================
// VERIFY LAN IP
// ========================================

const verifyLanIp = (clientIp) => {
  if (!clientIp) {
    return false;
  }

  const allowedCidrs = (
    process.env.ROOTS_ALLOWED_LAN_CIDRS || ""
  )
    .split(",")
    .map((cidr) => cidr.trim())
    .filter(Boolean);

  try {
    const address = ipaddr.parse(clientIp);

    return allowedCidrs.some((cidr) => {
      const [range, prefix] =
        ipaddr.parseCIDR(cidr);

      if (address.kind() !== range.kind()) {
        return false;
      }

      return address.match(range, prefix);
    });

  } catch {
    return false;
  }
};

// ========================================
// VERIFY ROOTS NETWORK
// ========================================

export const verifyRootsNetwork = (req) => {
  const clientIp = getClientIp(req);

  const mode =
    process.env.NETWORK_VERIFY_MODE;

  let isVerified = false;

  if (clientIp) {
    switch (mode) {
      case "public":
        isVerified =
          verifyPublicIp(clientIp);
        break;

      case "lan":
        isVerified =
          verifyLanIp(clientIp);
        break;

      default:
        isVerified = false;
    }
  }

  return {
    ipAddress: clientIp,

    mode,

    isVerified,

    message: isVerified
      ? "Đường truyền mạng ROOTS hợp lệ."
      : "Vui lòng kết nối mạng được cấp phép của ROOTS.",
  };
};
