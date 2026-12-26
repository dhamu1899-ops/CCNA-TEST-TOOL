window.CCNA_QUESTIONS = (window.CCNA_QUESTIONS || []).concat([
  {
    id: "D1-01",
    domain: "d1",
    subtopic: "OSI & TCP/IP Model",
    difficulty: "easy",
    type: "single",
    objective: "1.1 / 1.5",
    prompt: "At which OSI layer does a Layer 2 Ethernet switch primarily inspect headers to make forwarding decisions for unicast frames?",
    options: [
      { id: "A", text: "Physical layer (Layer 1)", why: "Layer 1 deals only with electrical signals, light pulses, and raw bits on the medium. Hubs and repeaters operate here; they do not read addresses." },
      { id: "B", text: "Data Link layer (Layer 2)", why: "Correct! Ethernet switches inspect the destination MAC address inside the Layer 2 frame header and match it against their MAC address table (CAM table) to forward frames." },
      { id: "C", text: "Network layer (Layer 3)", why: "Layer 3 handles logical IP addressing and packet routing between different networks. That is the primary role of a router (or multilayer switch with routing enabled)." },
      { id: "D", text: "Transport layer (Layer 4)", why: "Layer 4 provides end-to-end segmentation, port numbers (TCP/UDP), and reliability. Standard Layer 2 switches do not inspect TCP/UDP port numbers for switching." }
    ],
    correct: ["B"],
    explanation: "A standard Layer 2 switch builds a MAC address table by learning source MAC addresses on ingress ports and forwards frames based on the destination MAC address in the Data Link (Layer 2) header.",
    tip: "Remember: Layer 1 = Bits (Hub), Layer 2 = Frames/MAC (Switch), Layer 3 = Packets/IP (Router), Layer 4 = Segments/Ports (TCP/UDP)."
  },
  {
    id: "D1-02",
    domain: "d1",
    subtopic: "IPv4 Subnetting",
    difficulty: "medium",
    type: "single",
    objective: "1.6",
    prompt: "A network engineer needs to assign an IPv4 subnet for a point-to-point branch link that requires exactly 2 usable host addresses with zero wasted IP addresses. Which subnet mask should be used?",
    options: [
      { id: "A", text: "255.255.255.248 (/29)", why: "A /29 leaves 3 host bits (2^3 - 2 = 6 usable hosts), wasting 4 usable IP addresses." },
      { id: "B", text: "255.255.255.252 (/30)", why: "Correct! A /30 leaves 2 host bits: 2^2 = 4 total addresses minus network and broadcast = 2 usable host addresses—no wasted IPs on a traditional subnet." },
      { id: "C", text: "255.255.255.254 (/31)", why: "While RFC 3021 allows /31 on point-to-point router links, it technically provides 0 usable hosts under standard subnetting (network + broadcast consume both) and does not match the classic CCNA subnet calculation unless RFC 3021 is explicitly requested." },
      { id: "D", text: "255.255.255.240 (/28)", why: "A /28 leaves 4 host bits (2^4 - 2 = 14 usable hosts), wasting 12 usable addresses." }
    ],
    correct: ["B"],
    explanation: "Use the formula 2^h - 2 = usable hosts, where h is the number of host bits (0s in the subnet mask). With a /30 (255.255.255.252), h = 2, giving 2^2 - 2 = 2 usable IP addresses.",
    tip: "Memorize common tail masks: /29 = 6 hosts, /30 = 2 hosts, /28 = 14 hosts, /27 = 30 hosts, /26 = 62 hosts."
  },
  {
    id: "D1-03",
    domain: "d1",
    subtopic: "IPv4 Subnetting",
    difficulty: "medium",
    type: "single",
    objective: "1.6",
    prompt: "Which IPv4 address represents the broadcast address of the subnet containing host 172.16.45.138/26?",
    options: [
      { id: "A", text: "172.16.45.127", why: "172.16.45.127 is the broadcast address of the previous subnet (172.16.45.64/26), not the one containing .138." },
      { id: "B", text: "172.16.45.191", why: "Correct! With a /26 mask (255.255.255.192), the block size is 64. Subnets are .0, .64, .128, and .192. Host .138 falls in the .128–.191 subnet, so its broadcast address is 172.16.45.191." },
      { id: "C", text: "172.16.45.159", why: "172.16.45.159 would be the broadcast address if the prefix length were /27 (block size 32), not /26." },
      { id: "D", text: "172.16.45.255", why: "172.16.45.255 is the broadcast address for a /24 network, which covers all 256 addresses in the fourth octet." }
    ],
    correct: ["B"],
    explanation: "Block size = 256 - 192 = 64. Multiples of 64: 0, 64, 128, 192. Since 138 is between 128 and 191, the network ID is 172.16.45.128, usable range is .129–.190, and broadcast is 172.16.45.191.",
    tip: "Broadcast = (Next subnet ID) - 1. Next multiple of 64 after 128 is 192, so 192 - 1 = 191."
  },
  {
    id: "D1-04",
    domain: "d1",
    subtopic: "IPv4 Subnetting",
    difficulty: "hard",
    type: "single",
    objective: "1.6",
    prompt: "A campus department requires a subnet that can support at least 500 usable IPv4 host addresses. Which prefix length meets this requirement while wasting the fewest addresses?",
    options: [
      { id: "A", text: "/24", why: "A /24 has 8 host bits, providing 2^8 - 2 = 254 usable hosts—not enough for 500 devices." },
      { id: "B", text: "/23", why: "Correct! A /23 has 9 host bits (32 - 23 = 9), providing 2^9 - 2 = 510 usable host addresses, which supports 500 hosts with only 10 spare addresses." },
      { id: "C", text: "/22", why: "A /22 provides 2^10 - 2 = 1,022 usable hosts. It fits 500 hosts, but wastes far more addresses than /23." },
      { id: "D", text: "/25", why: "A /25 has only 7 host bits (126 usable hosts), far too small for 500 hosts." }
    ],
    correct: ["B"],
    explanation: "Find the smallest power of 2 minus 2 that is >= 500. 2^8 - 2 = 254 (too small). 2^9 - 2 = 510 (fits!). 9 host bits means 32 - 9 = 23 network bits (/23 or 255.255.254.0).",
    tip: "Double /24 for each bit borrowed leftward: /24 = 254, /23 = 510, /22 = 1022, /21 = 2046."
  },
  {
    id: "D1-05",
    domain: "d1",
    subtopic: "IPv4 Private & Special",
    difficulty: "easy",
    type: "multi",
    objective: "1.7",
    prompt: "Which TWO of the following IPv4 addresses fall within RFC 1918 private address ranges? (Choose two.)",
    options: [
      { id: "A", text: "172.32.10.5", why: "Incorrect. The Class B RFC 1918 range is 172.16.0.0 through 172.31.255.255. 172.32.x.x is a public IPv4 address." },
      { id: "B", text: "172.24.100.1", why: "Correct! 172.24.100.1 is inside the 172.16.0.0/12 private range (172.16.0.0–172.31.255.255)." },
      { id: "C", text: "192.169.1.10", why: "Incorrect. Only 192.168.0.0/16 is private. 192.169.x.x is publicly routable." },
      { id: "D", text: "10.255.254.1", why: "Correct! 10.255.254.1 is inside the 10.0.0.0/8 private range (10.0.0.0–10.255.255.255)." },
      { id: "E", text: "169.254.12.34", why: "Incorrect. 169.254.0.0/16 is APIPA (link-local auto-configuration), defined in RFC 3927, not an RFC 1918 private address range." }
    ],
    correct: ["B", "D"],
    explanation: "The three RFC 1918 private IPv4 ranges are: 10.0.0.0/8 (10.0.0.0–10.255.255.255), 172.16.0.0/12 (172.16.0.0–172.31.255.255), and 192.168.0.0/16 (192.168.0.0–192.168.255.255).",
    tip: "Exam trap alert: 172.15.x.x and 172.32.x.x are PUBLIC! Only 172.16 through 172.31 are private."
  },
  {
    id: "D1-06",
    domain: "d1",
    subtopic: "IPv6 Addressing",
    difficulty: "medium",
    type: "single",
    objective: "1.8 / 1.9",
    prompt: "Which IPv6 address correctly represents the compressed form of 2001:0db8:0000:0000:0042:0000:0000:0001?",
    options: [
      { id: "A", text: "2001:db8::42::1", why: "Invalid! You can use the double colon (::) ONLY ONCE per IPv6 address; otherwise a device cannot know how many zero hextets each :: represents." },
      { id: "B", text: "2001:db8::42:0:0:1", why: "Correct! Leading zeros are removed from every hextet, and the first longest run of consecutive all-zero hextets is replaced with a single :: (the remaining two zero hextets become 0:0)." },
      { id: "C", text: "2001:db8:0:0:42::1", why: "Not fully preferred per RFC 5952! When there is a tie between two runs of equal length (two zero hextets each), RFC 5952 requires compressing the LEFTMOST run." },
      { id: "D", text: "2001:db8:0:42::1", why: "Incorrect! This drops a hextet completely—there are only 7 hextets represented instead of 8." }
    ],
    correct: ["B"],
    explanation: "IPv6 compression rules (RFC 5952): 1) Omit leading zeros in each hextet. 2) Compress the longest consecutive sequence of all-zero hextets with :: (only once). 3) On a tie, compress the leftmost sequence.",
    tip: "Always count hextets after expanding :: to verify you still have exactly 8 groups of 16 bits."
  },
  {
    id: "D1-07",
    domain: "d1",
    subtopic: "IPv6 Addressing",
    difficulty: "medium",
    type: "single",
    objective: "1.8 / 1.9",
    prompt: "Which IPv6 prefix identifies a Link-Local Unicast address that is automatically used for Neighbor Discovery and is never routed beyond the local segment?",
    options: [
      { id: "A", text: "FC00::/7", why: "FC00::/7 (commonly FD00::/8) identifies Unique Local Addresses (ULA), similar to RFC 1918 private IPv4 addresses—routable inside an organization." },
      { id: "B", text: "FE80::/10", why: "Correct! FE80::/10 identifies IPv6 Link-Local addresses. Every IPv6-enabled interface automatically gets one for local communication, NDP, and routing protocol next hops." },
      { id: "C", text: "FF00::/8", why: "FF00::/8 is reserved for IPv6 Multicast addresses (there is no broadcast in IPv6)." },
      { id: "D", text: "2000::/3", why: "2000::/3 identifies Global Unicast Addresses (GUAs), which are publicly routable across the Internet." }
    ],
    correct: ["B"],
    explanation: "IPv6 address types: Global Unicast = 2000::/3, Unique Local = FC00::/7 (FD00::/8), Link-Local = FE80::/10, Multicast = FF00::/8, Loopback = ::1/128, Unspecified = ::/128.",
    tip: "FE80 looks like 'FEel Local'—link-local stays strictly on one Layer 2 broadcast domain."
  },
  {
    id: "D1-08",
    domain: "d1",
    subtopic: "IPv6 Addressing",
    difficulty: "hard",
    type: "single",
    objective: "1.9",
    prompt: "A router interface with MAC address 001A.2B3C.4D5E is configured to generate its IPv6 interface ID using EUI-64. Which 64-bit interface ID will it create?",
    options: [
      { id: "A", text: "001A:2BFF:FE3C:4D5E", why: "Forgot the U/L bit flip! You must invert the 7th bit of the first byte (00 hex = 00000000 binary → 00000010 binary = 02 hex)." },
      { id: "B", text: "021A:2BFF:FE3C:4D5E", why: "Correct! Split the MAC in half (001A.2B and 3C.4D5E), insert FFFE in the middle (001A:2BFF:FE3C:4D5E), and flip the 7th bit of the first byte: 00 becomes 02." },
      { id: "C", text: "021A:2BFE:FF3C:4D5E", why: "Inserted FEFF instead of FFFE! EUI-64 always inserts FFFE (not FEFF) in the middle of the split MAC address." },
      { id: "D", text: "011A:2BFF:FE3C:4D5E", why: "Flipped the 8th bit (01) instead of the 7th bit (02). In binary, bit positions from the left are 1-2-3-4-5-6-7-8 (values 128-64-32-16-8-4-2-1)." }
    ],
    correct: ["B"],
    explanation: "EUI-64 steps: 1) Split the 48-bit MAC in half (24 bits / 24 bits). 2) Insert FFFE in the middle. 3) Flip the 7th bit from the left (the Universal/Local bit, worth 2 in the second hex digit).",
    tip: "Quick hex trick for flipping the 7th bit: toggle the 2s place (XOR with 2). So 0↔2, 1↔3, 4↔6, 5↔7, 8↔A, 9↔B, C↔E, D↔F."
  },
  {
    id: "D1-09",
    domain: "d1",
    subtopic: "TCP vs UDP",
    difficulty: "easy",
    type: "multi",
    objective: "1.5",
    prompt: "Which TWO characteristics specifically describe TCP rather than UDP? (Choose two.)",
    options: [
      { id: "A", text: "Uses a three-way handshake (SYN, SYN-ACK, ACK) to establish a session", why: "Correct! TCP is connection-oriented and establishes a reliable session with a 3-way handshake before sending application data." },
      { id: "B", text: "Has a smaller 8-byte transport header for lower overhead", why: "Incorrect. UDP has a fixed 8-byte header. TCP has a minimum 20-byte header because it carries sequence, acknowledgment, window, and flag fields." },
      { id: "C", text: "Provides sequence numbers, acknowledgments, and retransmission of lost segments", why: "Correct! TCP guarantees reliable, in-order delivery via sequence numbers, ACKs, and retransmission timers." },
      { id: "D", text: "Best suited for real-time VoIP audio where latency matters more than retransmission", why: "Incorrect. Real-time voice and video prefer UDP because retransmitting late audio packets degrades call quality." },
      { id: "E", text: "Stateless and connectionless forwarding", why: "Incorrect. Connectionless best-effort delivery describes UDP, not TCP." }
    ],
    correct: ["A", "C"],
    explanation: "TCP is connection-oriented and reliable (3-way handshake, sequence/ACK numbers, flow control via windowing, error recovery, 20-byte min header). UDP is connectionless, low-overhead (8-byte header), and best-effort.",
    tip: "Use TCP when accuracy is critical (HTTP/HTTPS, SSH, FTP, SMTP). Use UDP when speed/low latency wins (VoIP, live video, DNS queries, TFTP, NTP)."
  },
  {
    id: "D1-10",
    domain: "d1",
    subtopic: "Physical & Cabling",
    difficulty: "easy",
    type: "single",
    objective: "1.3",
    prompt: "You need to connect two campus buildings located 1.8 km apart over a fiber link. Which cabling type should you select?",
    options: [
      { id: "A", text: "Category 6A UTP copper", why: "Copper Ethernet (including Cat 6A) is limited to a maximum run of 100 meters (328 ft)—nowhere near 1.8 km." },
      { id: "B", text: "Single-mode fiber (SMF)", why: "Correct! Single-mode fiber uses a very narrow core (around 9 microns) and laser light sources, supporting distances from several kilometers up to tens of kilometers with minimal attenuation." },
      { id: "C", text: "Multimode fiber (MMF) OM3 at 10 Gbps", why: "10GBASE-SR over OM3 multimode fiber typically reaches about 300 meters (400 m on OM4), well short of 1.8 km." },
      { id: "D", text: "Rollover console cable", why: "Rollover cables are short RS-232/serial cables used strictly for local device console management, not inter-building Ethernet links." }
    ],
    correct: ["B"],
    explanation: "Copper Ethernet (Cat 5e/6/6A) tops out at 100 m. Multimode fiber (MMF) is ideal for shorter intra-building/data center links (typically up to 300–550 m at 10 Gbps). Single-mode fiber (SMF) is built for long inter-building or WAN distances (kilometers).",
    tip: "Single-mode = Yellow jacket, Laser, Small core (~9 μm), long distance. Multimode = Aqua/Orange jacket, LED/VCSEL, Larger core (50/62.5 μm), short distance."
  },
  {
    id: "D1-11",
    domain: "d1",
    subtopic: "Physical & Cabling",
    difficulty: "medium",
    type: "single",
    objective: "1.4",
    prompt: "An engineer runs `show interfaces GigabitEthernet0/1` and observes a steadily increasing number of CRC errors and runts on a link connecting to a legacy server. What is the MOST likely cause?",
    options: [
      { id: "A", text: "The port is assigned to the wrong VLAN", why: "A VLAN mismatch causes reachability issues or native VLAN warnings, not physical Layer 1/2 framing errors like CRC errors and runts." },
      { id: "B", text: "Duplex mismatch or faulty physical cabling/EMI", why: "Correct! CRC errors and runts (frames smaller than 64 bytes) are classic symptoms of bad cables, damaged connectors, electromagnetic interference, or a half/full-duplex mismatch." },
      { id: "C", text: "Missing default gateway on the server", why: "A missing default gateway prevents reaching remote IP subnets, not corrupted frames on the local physical interface." },
      { id: "D", text: "OSPF hello timer mismatch", why: "OSPF timers prevent Layer 3 neighbor adjacencies from forming; they do not generate CRC errors or runts." }
    ],
    correct: ["B"],
    explanation: "CRC errors occur when the frame check sequence (FCS) fails due to noise, bad cabling, or collisions. Runts (<64 bytes) often indicate late/normal collisions caused by duplex mismatches (one side half, one side full).",
    tip: "Interface error guide: Runts (<64 B) & late collisions = duplex mismatch. Giants (>1518 B) = MTU mismatch. CRCs = bad cable/SFP/EMI."
  },
  {
    id: "D1-12",
    domain: "d1",
    subtopic: "Network Topologies",
    difficulty: "easy",
    type: "single",
    objective: "1.2",
    prompt: "In a modern data center spine-and-leaf topology, how are the switches interconnected?",
    options: [
      { id: "A", text: "Every leaf connects to every other leaf in a full mesh", why: "Leaves do NOT connect directly to other leaves. All east-west traffic between leaves traverses a spine switch." },
      { id: "B", text: "Every leaf switch connects to every spine switch, with no spine-to-spine or leaf-to-leaf links", why: "Correct! Spine-and-leaf guarantees predictable, deterministic latency (exactly two hops between any two servers on different leaves) and easy horizontal scaling." },
      { id: "C", text: "A single spine connects to a ring of access switches", why: "That describes a ring topology with a single point of failure, not a redundant Clos spine-and-leaf fabric." },
      { id: "D", text: "Three hierarchical tiers: Core, Distribution, and Access", why: "Three-tier is the traditional campus LAN design, whereas two-tier spine-and-leaf is optimized for east-west data center traffic." }
    ],
    correct: ["B"],
    explanation: "Spine-and-leaf (Clos architecture) connects every leaf to every spine. Servers connect only to leaves. This eliminates STP blocking (Layer 3 ECMP is used) and ensures every server-to-server path crosses the same number of hops.",
    tip: "Remember: Leaf ↔ Spine only. Never Leaf ↔ Leaf, never Spine ↔ Spine."
  },
  {
    id: "D1-13",
    domain: "d1",
    subtopic: "Network Devices",
    difficulty: "easy",
    type: "single",
    objective: "1.1",
    prompt: "What is the key architectural difference between a Layer 2 switch and a hub regarding collision domains and broadcast domains?",
    options: [
      { id: "A", text: "A switch separates broadcast domains per port, while a hub separates collision domains per port", why: "Completely backwards! Hubs share both collision and broadcast domains. Switches separate collision domains per port—only routers/VLANs separate broadcast domains." },
      { id: "B", text: "A switch puts every port in its own collision domain (and all ports in one broadcast domain by default), whereas a hub puts all ports in a single collision and broadcast domain", why: "Correct! Each switch port is an independent collision domain (eliminated altogether in full-duplex mode), while VLANs/routers are needed to split broadcast domains." },
      { id: "C", text: "Both switches and hubs create a separate collision domain per port", why: "Incorrect. A hub is a Layer 1 multiport repeater that floods signals out every port, so all connected devices share one collision domain." },
      { id: "D", text: "A switch blocks all Ethernet broadcast frames by default", why: "False! Switches flood Layer 2 broadcasts (FF:FF:FF:FF:FF:FF) out every port in the same VLAN except the ingress port." }
    ],
    correct: ["B"],
    explanation: "Each switch port = 1 collision domain. All ports in the same VLAN = 1 broadcast domain. Routers break up broadcast domains.",
    tip: "Classic CCNA count question: count every switch port for collision domains, and count VLANs/router interfaces for broadcast domains."
  },
  {
    id: "D1-14",
    domain: "d1",
    subtopic: "Wireless Principles",
    difficulty: "medium",
    type: "single",
    objective: "1.11",
    prompt: "Which three channels in the 2.4 GHz Wi-Fi band are non-overlapping when deploying 20 MHz channel widths?",
    options: [
      { id: "A", text: "Channels 1, 5, and 9", why: "Each 2.4 GHz Wi-Fi channel is 20–22 MHz wide, while centers are spaced only 5 MHz apart. 5 - 1 = 4 (20 MHz) causes slight adjacent-channel overlap in North America." },
      { id: "B", text: "Channels 1, 6, and 11", why: "Correct! Channels 1, 6, and 11 have centers spaced 25 MHz apart, preventing adjacent-channel interference across the 2.4 GHz band." },
      { id: "C", text: "Channels 2, 7, and 12", why: "Channel 12 is restricted in North America (FCC allows 1–11). The universal standard trio is 1, 6, and 11." },
      { id: "D", text: "Channels 36, 40, and 44", why: "Channels 36, 40, and 44 are in the 5 GHz UNII-1 band, not the 2.4 GHz band." }
    ],
    correct: ["B"],
    explanation: "In the 2.4 GHz ISM band, channels 1, 6, and 11 are the three standard non-overlapping 20 MHz channels. The 5 GHz band offers many more non-overlapping channels (e.g., 36, 40, 44, 48, etc.).",
    tip: "2.4 GHz non-overlapping channels = 1, 6, 11 (add 5 each time!)."
  },
  {
    id: "D1-15",
    domain: "d1",
    subtopic: "Wireless Principles",
    difficulty: "easy",
    type: "single",
    objective: "1.11",
    prompt: "Compared to the 2.4 GHz band, which statement accurately describes the 5 GHz Wi-Fi band?",
    options: [
      { id: "A", text: "Longer range and better wall penetration", why: "Lower frequencies penetrate solid walls better and travel farther. 2.4 GHz outperforms 5 GHz in range and obstacle penetration." },
      { id: "B", text: "Higher throughput potential and many more non-overlapping channels, with shorter range", why: "Correct! 5 GHz attenuates faster through walls (shorter coverage cells), but provides wider channel bonding and far more non-overlapping channels for higher speeds and lower interference." },
      { id: "C", text: "Only three non-overlapping channels available globally", why: "That describes the congested 2.4 GHz band (channels 1, 6, 11)." },
      { id: "D", text: "Prone to severe interference from Bluetooth devices and microwave ovens", why: "Bluetooth and microwave ovens operate in the 2.4 GHz band, not 5 GHz." }
    ],
    correct: ["B"],
    explanation: "5 GHz offers higher capacity, wider channels (40/80/160 MHz), and less interference, at the expense of shorter effective distance and reduced penetration through walls.",
    tip: "Higher frequency = Faster speed + More channels + Shorter range."
  },
  {
    id: "D1-16",
    domain: "d1",
    subtopic: "Virtualization & Cloud",
    difficulty: "easy",
    type: "single",
    objective: "1.12",
    prompt: "What distinguishes a Type 1 (bare-metal) hypervisor such as VMware ESXi from a Type 2 (hosted) hypervisor such as Oracle VirtualBox?",
    options: [
      { id: "A", text: "A Type 1 hypervisor runs directly on physical server hardware without a host OS underneath", why: "Correct! Bare-metal Type 1 hypervisors run directly on the hardware for superior performance, efficiency, and security in enterprise data centers." },
      { id: "B", text: "A Type 1 hypervisor can only run Linux guest VMs", why: "False. Enterprise Type 1 hypervisors run Windows, Linux, BSD, and network appliance VMs simultaneously." },
      { id: "C", text: "A Type 2 hypervisor is preferred for production data centers because it uses an underlying Windows/macOS OS", why: "Adding a full host OS underneath increases overhead and attack surface, making Type 2 hypervisors best for labs and desktops." },
      { id: "D", text: "A Type 1 hypervisor requires each VM to have its own dedicated physical NIC", why: "False. Virtual switches (vSwitches) allow dozens of VMs to share physical NICs safely." }
    ],
    correct: ["A"],
    explanation: "Type 1 (bare-metal) = installed directly on hardware (ESXi, Hyper-V, KVM). Type 2 (hosted) = installed as an application inside a host OS (VirtualBox, VMware Workstation).",
    tip: "Think: Type 1 = Tier 1 / Data Center / Direct on Metal."
  },
  {
    id: "D1-17",
    domain: "d1",
    subtopic: "Switching Concepts",
    difficulty: "medium",
    type: "single",
    objective: "1.13",
    prompt: "A brand-new switch with an empty MAC address table receives a unicast frame from PC-A (MAC AA:AA) destined for PC-B (MAC BB:BB) on port Gi0/1. What two actions does the switch perform?",
    options: [
      { id: "A", text: "Learns BB:BB on Gi0/1 and drops the frame", why: "Switches learn the SOURCE MAC (AA:AA), never the destination MAC, and they flood unknown unicast frames rather than dropping them." },
      { id: "B", text: "Learns AA:AA on Gi0/1 and floods the frame out all other ports in the same VLAN except Gi0/1", why: "Correct! Switches always learn source MAC → ingress port. Because BB:BB is unknown, it performs unknown unicast flooding out every other port in that VLAN." },
      { id: "C", text: "Sends an ARP request for BB:BB on behalf of PC-A", why: "A Layer 2 switch does not generate ARP requests to forward frames. PC-A already resolved BB:BB via ARP before transmitting." },
      { id: "D", text: "Forwards the frame out Gi0/1 back to PC-A", why: "Switches never flood a frame back out the exact same ingress port it arrived on." }
    ],
    correct: ["B"],
    explanation: "Switch forwarding logic: 1) Record Source MAC + Ingress Port in CAM table. 2) Look up Destination MAC. If found, forward only out that port (or filter if same port). If not found (unknown unicast), flood out all other ports in the same VLAN.",
    tip: "Switches Learn from SOURCE, Forward by DESTINATION."
  },
  {
    id: "D1-18",
    domain: "d1",
    subtopic: "IPv4 Subnetting",
    difficulty: "medium",
    type: "cli",
    objective: "1.6",
    prompt: "CLI / Written Answer: Enter the dotted-decimal subnet mask equivalent to a /27 prefix length.",
    exhibit: "Prefix Length: /27\nBinary: 11111111.11111111.11111111.11100000",
    acceptedAnswers: ["255.255.255.224"],
    placeholder: "e.g. 255.255.255.0",
    hint: "Add the values of the first three bits in the 4th octet: 128 + 64 + 32 = ?",
    explanation: "A /27 has 27 network bits (8 + 8 + 8 + 3). In the fourth octet, the three leftmost bits represent 128 + 64 + 32 = 224. Thus /27 = 255.255.255.224 (block size 32, 30 usable hosts).",
    wrongExamples: [
      { answer: "255.255.255.192", why: "That is /26 (128 + 64 = 192), only 2 bits in the fourth octet (62 usable hosts)." },
      { answer: "255.255.255.240", why: "That is /28 (128 + 64 + 32 + 16 = 240), 4 bits in the fourth octet (14 usable hosts)." },
      { answer: "0.0.0.31", why: "That is the wildcard mask for /27, not the subnet mask." }
    ],
    tip: "Prefix octets memorized: .128 (/25), .192 (/26), .224 (/27), .240 (/28), .248 (/29), .252 (/30)."
  },
  {
    id: "D1-19",
    domain: "d1",
    subtopic: "IPv6 Addressing",
    difficulty: "medium",
    type: "single",
    objective: "1.9",
    prompt: "Which IPv6 mechanism replaces ARP (Address Resolution Protocol) to map an IPv6 address to a Layer 2 MAC address?",
    options: [
      { id: "A", text: "DHCPv6 Relay", why: "DHCPv6 allocates IPv6 addresses and DNS options; it does not resolve Layer 3 addresses to Layer 2 MAC addresses." },
      { id: "B", text: "ICMPv6 Neighbor Discovery Protocol (NDP) using NS and NA messages", why: "Correct! IPv6 has no ARP and no broadcast. NDP uses ICMPv6 Neighbor Solicitation (NS) sent to the solicited-node multicast address and Neighbor Advertisement (NA) replies to resolve MAC addresses." },
      { id: "C", text: "Reverse ARP (RARP)", why: "RARP is an obsolete IPv4-era protocol used by diskless clients to discover their IPv4 address from a MAC address." },
      { id: "D", text: "Proxy ARP", why: "Proxy ARP is an IPv4 router technique for responding to ARP queries on behalf of another network; it does not exist in IPv6." }
    ],
    correct: ["B"],
    explanation: "ICMPv6 NDP performs address resolution (NS/NA), router discovery (RS/RA), and Duplicate Address Detection (DAD) using multicast rather than broadcast.",
    tip: "IPv4 ARP Request/Reply → IPv6 ICMPv6 NS (Neighbor Solicitation) / NA (Neighbor Advertisement)."
  },
  {
    id: "D1-20",
    domain: "d1",
    subtopic: "OSI & TCP/IP Model",
    difficulty: "medium",
    type: "single",
    objective: "1.5",
    prompt: "During data encapsulation on a sending host, which sequence correctly orders the Protocol Data Units (PDUs) from the Transport layer down to the Physical layer?",
    options: [
      { id: "A", text: "Packet → Segment → Frame → Bits", why: "Segments come BEFORE Packets (Transport layer is Layer 4, Network layer is Layer 3)." },
      { id: "B", text: "Segment → Packet → Frame → Bits", why: "Correct! Transport (L4) creates Segments (or Datagrams for UDP), Network (L3) encapsulates them into Packets, Data Link (L2) wraps them into Frames, and Physical (L1) transmits Bits." },
      { id: "C", text: "Frame → Packet → Segment → Bits", why: "That reverses Layers 2–4 (Frame is Layer 2, closer to the wire than Packet and Segment)." },
      { id: "D", text: "Data → Frame → Packet → Bits", why: "Missing Segment and swaps Frame with Packet." }
    ],
    correct: ["B"],
    explanation: "Encapsulation adds headers as data travels down the stack: Data (App) → Segment/Datagram (L4) → Packet (L3) → Frame (L2) → Bits (L1). De-encapsulation reverses this order on the receiver.",
    tip: "Mnemonic going down (L4→L1): Some People Fear Birthdays (Segment, Packet, Frame, Bits)."
  },
  {
    id: "D1-21",
    domain: "d1",
    subtopic: "Network Devices",
    difficulty: "medium",
    type: "single",
    objective: "1.1",
    prompt: "What primary capability distinguishes a Next-Generation Firewall (NGFW) from a traditional stateful packet-filtering firewall?",
    options: [
      { id: "A", text: "Ability to track TCP connection state (SYN/ACK)", why: "Traditional stateful firewalls already track TCP/UDP session state tables." },
      { id: "B", text: "Deep Packet Inspection (DPI), application-layer awareness, and integrated IPS/URL filtering", why: "Correct! NGFWs inspect traffic up through Layer 7 to identify specific applications, users, and threats (IPS/malware/SSL inspection) regardless of port number." },
      { id: "C", text: "Ability to filter strictly by source and destination IP addresses", why: "Filtering only by IP addresses is basic stateless/ACL packet filtering, not NGFW inspection." },
      { id: "D", text: "Replacing Layer 2 access switches for PoE power delivery", why: "Firewalls do not replace PoE access switches in campus closets." }
    ],
    correct: ["B"],
    explanation: "NGFWs extend classic stateful inspection with Layer 7 application visibility/control (App-ID), user identity integration, integrated Intrusion Prevention System (IPS), and threat intelligence feeds.",
    tip: "Traditional firewall = Layer 3/4 (IP + Port + State). NGFW = Layer 7 (App + User + IPS/Malware)."
  },
  {
    id: "D1-22",
    domain: "d1",
    subtopic: "Physical & Cabling",
    difficulty: "medium",
    type: "cli",
    objective: "1.4",
    prompt: "CLI / Written Answer: Which Cisco IOS privileged EXEC command displays a concise summary table of all interfaces showing their IP address, Layer 1 status, Layer 2 protocol status, and ok/method?",
    exhibit: "Router# ?",
    acceptedAnswers: ["show ip interface brief", "sh ip int br", "sh ip int brief", "show ip int br"],
    placeholder: "Type the Cisco IOS show command",
    hint: "Starts with 'show ip interface ...'",
    explanation: "`show ip interface brief` is the single most common Cisco troubleshooting command. It outputs Interface, IP-Address, OK?, Method, Status (Layer 1), and Protocol (Layer 2).",
    wrongExamples: [
      { answer: "show interfaces status", why: "Works on Catalyst switches for Layer 2 port info (VLAN/duplex/speed), but does NOT display IP addresses." },
      { answer: "show running-config", why: "Displays raw configuration lines rather than operational up/down status." },
      { answer: "show ip route", why: "Displays the routing table, not interface Layer 1/Layer 2 status." }
    ],
    tip: "Status = Layer 1 (physical), Protocol = Layer 2 (data link). 'administratively down' means `shutdown` is configured."
  }
]);
