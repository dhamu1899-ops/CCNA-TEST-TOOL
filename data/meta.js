window.CCNA_META = {
  examCode: "200-301",
  examVersion: "v1.1",
  examTitle: "Cisco Certified Network Associate (CCNA 200-301)",
  passingScaledScore: 825,
  maxScaledScore: 1000,
  minScaledScore: 300,
  officialDurationMinutes: 120,
  domains: [
    {
      id: "d1",
      number: 1,
      name: "Network Fundamentals",
      shortName: "Fundamentals",
      weight: 20,
      color: "#2563eb",
      description: "Network components, topologies, cabling, TCP/UDP, IPv4 subnetting, IPv6 addressing, wireless principles, and virtualization."
    },
    {
      id: "d2",
      number: 2,
      name: "Network Access",
      shortName: "Network Access",
      weight: 20,
      color: "#0891b2",
      description: "VLANs, 802.1Q trunking, CDP/LLDP, LACP/PAgP EtherChannel, Rapid PVST+, STP protections, and Cisco wireless architectures."
    },
    {
      id: "d3",
      number: 3,
      name: "IP Connectivity",
      shortName: "IP Connectivity",
      weight: 25,
      color: "#7c3aed",
      description: "Routing table logic, longest prefix match, AD values, IPv4/IPv6 static & floating static routes, single-area OSPFv2, and FHRP (HSRP)."
    },
    {
      id: "d4",
      number: 4,
      name: "IP Services",
      shortName: "IP Services",
      weight: 10,
      color: "#059669",
      description: "NAT/PAT, NTP, DHCP, DNS, SNMP, Syslog severity levels, QoS marking & queuing, SSH, and TFTP/FTP."
    },
    {
      id: "d5",
      number: 5,
      name: "Security Fundamentals",
      shortName: "Security",
      weight: 15,
      color: "#dc2626",
      description: "Security threats, CIA triad, AAA (TACACS+/RADIUS), VPNs, standard & extended ACLs, port security, DHCP snooping, DAI, and WPA2/WPA3."
    },
    {
      id: "d6",
      number: 6,
      name: "Automation and Programmability",
      shortName: "Automation",
      weight: 10,
      color: "#d97706",
      description: "SDN, Catalyst Center (DNA Center), REST APIs, HTTP methods & status codes, JSON/XML/YAML, and Ansible/Puppet/Chef/Terraform."
    }
  ],
  quickReference: {
    adminDistances: [
      { source: "Connected", ad: 0 },
      { source: "Static Route", ad: 1 },
      { source: "eBGP", ad: 20 },
      { source: "Internal EIGRP", ad: 90 },
      { source: "OSPF", ad: 110 },
      { source: "IS-IS", ad: 115 },
      { source: "RIP", ad: 120 },
      { source: "External EIGRP", ad: 170 },
      { source: "iBGP", ad: 200 },
      { source: "Unknown / Unbelievable", ad: 255 }
    ],
    syslogLevels: [
      { level: 0, name: "Emergencies", desc: "System is unusable" },
      { level: 1, name: "Alerts", desc: "Immediate action needed" },
      { level: 2, name: "Critical", desc: "Critical conditions" },
      { level: 3, name: "Errors", desc: "Error conditions" },
      { level: 4, name: "Warnings", desc: "Warning conditions" },
      { level: 5, name: "Notifications", desc: "Normal but significant condition" },
      { level: 6, name: "Informational", desc: "Informational messages" },
      { level: 7, name: "Debugging", desc: "Debugging messages" }
    ],
    ports: [
      { proto: "FTP (Data/Ctrl)", transport: "TCP", port: "20 / 21" },
      { proto: "SSH / SCP / SFTP", transport: "TCP", port: "22" },
      { proto: "Telnet", transport: "TCP", port: "23" },
      { proto: "SMTP", transport: "TCP", port: "25" },
      { proto: "DNS", transport: "UDP / TCP", port: "53" },
      { proto: "DHCP (Server/Client)", transport: "UDP", port: "67 / 68" },
      { proto: "TFTP", transport: "UDP", port: "69" },
      { proto: "HTTP", transport: "TCP", port: "80" },
      { proto: "NTP", transport: "UDP", port: "123" },
      { proto: "SNMP / Trap", transport: "UDP", port: "161 / 162" },
      { proto: "HTTPS", transport: "TCP", port: "443" },
      { proto: "Syslog", transport: "UDP", port: "514" }
    ],
    multicastAddresses: [
      { addr: "224.0.0.5", usage: "All OSPF Routers (AllSPFRouters)" },
      { addr: "224.0.0.6", usage: "OSPF DR / BDR Routers (AllDRouters)" },
      { addr: "224.0.0.9", usage: "RIPv2 Routers" },
      { addr: "224.0.0.10", usage: "EIGRP Routers" },
      { addr: "224.0.0.2", usage: "HSRPv1 Routers (UDP 1985)" },
      { addr: "224.0.0.102", usage: "HSRPv2 Routers (UDP 1985)" },
      { addr: "FF02::1", usage: "IPv6 All Nodes (link-local)" },
      { addr: "FF02::2", usage: "IPv6 All Routers (link-local)" }
    ]
  }
};

window.CCNA_QUESTIONS = window.CCNA_QUESTIONS || [];
