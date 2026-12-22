interface Course {
  label: string;
  number: string;
  title: string;
  description: string;
}

export const coursework: { group: string; courses: Course[] }[] = [
  {
    group: "Systems",
    courses: [
      {
        label: "Operating Systems",
        number: "CS 4410",
        title: "Operating Systems",
        description:
          "Introduction to the design of systems programs, with emphasis on multiprogrammed operating systems. Topics include concurrency, synchronization, deadlocks, memory management, protection, input-output methods, networking, file systems and security. The impact of network and distributed computing environments on operating systems is also discussed.",
      },
      {
        label: "Systems Programming",
        number: "CS 3410",
        title: "Computer System Organization and Programming",
        description:
          "Introduction to computer organization, systems programming and the hardware/ software interface. Topics include instruction sets, computer arithmetic, datapath design, data formats, addressing modes, memory hierarchies including caches and virtual memory, I/O devices, bus-based I/O systems, and multicore architectures. Students learn assembly language programming and design a pipelined RISC processor.",
      },
      {
        label: "Computer Networks",
        number: "CS 4450",
        title: "Introduction to Computer Networks",
        description:
          "This course introduces the basic architectural and design principles of computer networking including the design of communication protocols, congestion control, routing and switching, Internet, data center networks and wireless networks.",
      },
      {
        label: "Database Systems",
        number: "CS 4320",
        title: "Introduction to Database Systems",
        description:
          "Introduction to modern database and data storage systems. Concepts covered include data models, query languages, database designs, storage structures, access methods, query processing and optimization, transaction management, and recovery in both relational and nonrelational data storage systems.",
      },
      {
        label: "Distributed Computing Principles",
        number: "CS 5414",
        title: "Distributed Computing Principles",
        description:
          "Studies the abstractions and algorithms that constitute the foundations for implementing concurrent and distributed computing, with emphasis on supporting fault-tolerance. Topics vary to reflect advances in the field but typically include global state snapshots, causality and clocks (logical and physical), agreement and consensus, primary-backup and state-machine replication, quorums, and gossip. Students undertake a substantial software project to put these ideas into practice. Many students obtain additional project credit by co-registering in CS 4999 or CS 5999.",
      },
    ],
  },
  {
    group: "AI and ML",
    courses: [
      {
        label: "Artificial Intelligence",
        number: "CS 3700",
        title: "Foundations of AI Reasoning and Decision-Making",
        description:
          "Introduction to major topics in artificial intelligence, including heuristic search, game-playing, knowledge representation and reasoning, planning, probabilistic inference, sequential decision-making and reinforcement learning.",
      },
      {
        label: "Machine Learning",
        number: "CS 3780",
        title: "Introduction to Machine Learning",
        description:
          "The course provides an introduction to machine learning, focusing on supervised learning and its theoretical foundations. Topics include regularized linear models, boosting, kernels, deep networks, generative models, online learning, and ethical questions arising in ML applications.",
      },
      {
        label: "Deep Learning",
        number: "CS 4782",
        title: "Introduction to Deep Learning",
        description:
          "This class is an introductory course to deep learning. It covers the fundamental principles behind training and inference of deep networks, the specific architecture design choices applicable for different data modalities, discriminative and generative settings, and the ethical and societal implications of such models.",
      },
      {
        label: "Computer Vision",
        number: "CS 4670",
        title: "Introduction to Computer Vision",
        description:
          "An in-depth introduction to computer vision. The goal of computer vision is to compute properties of our world-the 3D shape of an environment, the motion of objects, the names of people or things-through analysis of digital images or videos. The course covers a range of topics, including 3D reconstruction, image segmentation, object recognition, and vision algorithms fro the Internet, as well as key algorithmic, optimization, and machine learning techniques, such as graph cuts, non-linear least squares, and deep learning. This course emphasizes hands-on experience with computer vision, and several large programming projects.",
      },
      {
        label: "Text Mining",
        number: "INFO 3350",
        title: "Text Mining History and Literature",
        description:
          "The class will introduce methods for computer-assisted analysis of historical and literary text collections. It will cover corpus curation, representing text as data, building statistical models from text, and interpreting quantitative results. The class will also reflect on how computational methods fit with existing practices in the humanities, and how we can use models as complements to our own interpretations. Following the course, students will be able to assist faculty in quantitative and computational humanities scholarship.",
      },
      {
        label: "Robotics",
        number: "CS 4750",
        title: "Foundations of Robotics",
        description:
          "Robotics is interdisciplinary and draws inspiration from many different fields towards solving a variety of tasks in real-world environments using physical systems. This course is a challenging introduction to basic computational concepts used broadly in robotics. By the end of this course, students should have a fundamental understanding of how the different sub-fields of robotics such as kinematics, state-estimation, motion planning, and controls come together to develop intelligent behaviors in physical robotic systems. The mathematical basis of each area will be emphasized, and concepts will be motivated using common robotics applications. Students will be evaluated using a mixture of theoretical and programming exercises throughout the semester.",
      },
    ],
  },
  {
    group: "Foundations",
    courses: [
      {
        label: "Data Structures",
        number: "CS 2110",
        title: "Object-Oriented Programming and Data Structures",
        description:
          'Intermediate programming in a high-level language and introduction to computer science. Topics include object-oriented programming (classes, objects, subclasses, types), graphical user interfaces, algorithm analysis (asymptotic complexity, big "O" notation), recursion, testing, program correctness (loop invariants), searching/sorting, data structures (lists, trees, stacks, queues, heaps, search trees, hash tables, graphs), graph algorithms. Java is the principal programming language.',
      },
      {
        label: "Analysis of Algorithms",
        number: "CS 4820",
        title: "Introduction to Analysis of Algorithms",
        description:
          "Develops techniques used in the design and analysis of algorithms, with an emphasis on problems arising in computing applications. Example applications are drawn from systems and networks, artificial intelligence, computer vision, data mining, and computational biology. This course covers four major algorithm design techniques (greedy algorithms, divide-and-conquer, dynamic programming, and network flow), undecidability and NP-completeness, and algorithmic techniques for intractable problems (including identification of structured special cases , approximation algorithms, local search heuristics, and online algorithms).",
      },
      {
        label: "Discrete Structures",
        number: "CS 2800",
        title: "Discrete Structures",
        description:
          "Covers the mathematics that underlies most of computer science. Topics include mathematical induction; logical proof; propositional and predicate calculus; combinatorics and discrete mathematics; some basic elements of basic probability theory; basic number theory; sets, functions, and relations; graphs; and finite-state machines. These topics are discussed in the context of applications to many areas of computer science, such as the RSA cryptosystem and web searching.",
      },
      {
        label: "Functional Programming",
        number: "CS 3110",
        title: "Data Structures and Functional Programming",
        description:
          "Advanced programming course that emphasizes functional programming techniques and data structures. Programming topics include recursive and higher-order procedures, models of programming language evaluation and compilation, type systems, and polymorphism. Data structures and algorithms covered include graph algorithms, balanced trees, memory heaps, and garbage collection. Also covers techniques for analyzing program performance and correctness.",
      },
    ],
  },
  {
    group: "Data and design",
    courses: [
      {
        label: "Data Science",
        number: "ECE 2720",
        title: "Data Science for Engineers",
        description:
          "An introduction to data science for engineers. The data science workflow: acquisition and cleansing, exploration and modeling, prediction and decision making, visualization and presentation. Tools for data science including numerical optimization, the Discrete Fourier Transform, Principal Component Analysis, and probability with a focus on statistical inference and correlation methods. Techniques for different steps in the workflow including outlier detection, filtering, regression, classification, and techniques for avoiding overfitting. Methods for combining domain-agnostic data analysis tools with the types of domain-specific knowledge that are common in engineering. Ethical considerations. Optional topics include classification via neural networks, outlier detection, and Markov chains. Programming projects in Python.",
      },
      {
        label: "Qualitative User Research/Design",
        number: "INFO 4400",
        title: "Qualitative User Research and Design Methods",
        description:
          "This upper-level course provides an in-depth understanding of and experience with advanced concepts and techniques for researching, ideating, critiquing, designing, prototyping, and evaluating interactive technologies intended for people to use and incorporate in their lives. The course focuses on advanced user research and design methods.",
      },
    ],
  },
];
