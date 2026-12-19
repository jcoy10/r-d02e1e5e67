/* Luther's Small Catechism (2017 CPH) — verbatim text only; no bot-authored commentary (Jeff, Dec 18, 2026).
   Commandment text + "What does this mean?" from catechism.cph.org draft — verify against Jeff's 2017 CPH hardback.
   Key verses: verbatim ESV (esv.org). Psalm 23:1–6: verbatim ESV.
   Commandments 1–4 ending prayers + Psalm & Hymn lines transcribed verbatim from Jeff's screenshots of his
   2017 CPH Small Catechism app (sent Dec 18, 2026, 9:14–9:17 PM PT).
   centralThought: verbatim "The Central Thought" section from catechism.cph.org (fetched Dec 18, 2026), source wording kept as-is.
   cphExplanationQuestions: slot for the official 2017 CPH "with Explanation" Q&A (Q24–58 for Commandments 1–4),
   Commandments 1–2 (Q24–47) filled verbatim from Jeff's shared text (Dec 18, 2026); Commandments 3–4 await Jeff's text. No Scripture proof-text components are shown under each Q&A per Jeff. Do not write or paraphrase Q&A. */
window.CATECHISM_AND_SCRIPTURE = {
  "sourceNotice": "Text drafted from catechism.cph.org (© CPH) and esv.org (ESV). Confirm final wording against Jeff's 2017 CPH hardback before launch.",
  "commandments": [
    {
      "id": "cmd-1",
      "weekLabel": "Week of Dec 21 (Piece 1 of 2)",
      "part": "The Ten Commandments",
      "title": "The First Commandment",
      "text": "You shall have no other gods.",
      "meaning": "We should fear, love, and trust in God above all things.",
      "keyVerse": {
        "ref": "Proverbs 3:5 (ESV)",
        "text": "Trust in the LORD with all your heart, and do not lean on your own understanding."
      },
      "prayerStatus": "verified-jeff-screenshot",
      "psalmHymn": "Psalm 1, Hymn (LSB 581, stanzas 1–2)",
      "prayer": "Lord God, author and source of all that is good, give us wisdom to fear Your wrath, strength to love You above all things, and faith to trust in Your promises alone, that by Your grace we may serve You all our days and finally come to inherit Your heavenly kingdom; through Jesus Christ, Your Son, our Lord, who lives and reigns with You and the Holy Spirit, one God, now and forever. Amen.",
      "textBuildPhrases": [
        "You shall have",
        "no other gods."
      ],
      "meaningBuildPhrases": [
        "We should fear,",
        "love, and trust",
        "in God",
        "above all things."
      ],
      "cphExplanationQuestions": [
        {
          "number": 24,
          "section": "A Closer Reading",
          "q": "What does it mean to have a god?",
          "a": "It means to trust in and rely on something or someone wholeheartedly to help us in times of need and to give us all good things.",
          "check": {"prompt":"According to the answer, what does it mean to have a god?","choices":["To trust in and rely on something or someone wholeheartedly for help and all good things","To attend worship services and memorize prayers every week","To believe that a higher power exists somewhere in the universe"],"correctIndex":0}
        },
        {
          "number": 25,
          "section": "A Closer Reading",
          "q": "Why does God not want us to have any other gods besides Him?",
          "a": "As our Creator and the only true God, God loves us and knows that only He can provide us with all we need for time and eternity.",
          "check": {"prompt":"Why does God not want us to have any other gods besides Him?","choices":["Because other gods only help people with earthly things like food and shelter","Because He loves us and knows only He can provide all we need for time and eternity","Because God wants us to prove our loyalty by earning His favor first"],"correctIndex":1}
        },
        {
          "number": 26,
          "section": "A Closer Reading",
          "q": "What does God require of us in the First Commandment?",
          "a": "We should fear, love, and trust in Him above all.",
          "check": {"prompt":"What does God require of us in the First Commandment?","choices":["That we should obey His laws and follow every rule carefully","That we should pray to Him and give offerings at the temple","That we should fear, love, and trust in Him above all"],"correctIndex":2}
        },
        {
          "number": 27,
          "section": "A Closer Reading",
          "q": "Should all people fear, love, and trust in God?",
          "a": "Yes. He created all people to live under His care and to trust and rely upon Him. He is the one true God, who reveals Himself in Jesus Christ, the world's only Savior. There is no other God.",
          "check": {"prompt":"According to the answer, should all people fear, love, and trust in God?","choices":["Yes, because He created all people to live under His care","No, only people who belong to God's chosen nation","Only people who have already learned about Jesus Christ"],"correctIndex":0}
        },
        {
          "number": 28,
          "section": "A Closer Reading",
          "q": "What does it mean to fear God above all things?",
          "a": "It means to take God seriously as our Creator and Judge. He means what He says when He threatens to punish those who disobey.",
          "check": {"prompt":"What does it mean to fear God above all things?","choices":["To be frightened of God so that we stay away from Him","To respect God the way we respect our parents and teachers","To take God seriously as our Creator and Judge"],"correctIndex":2}
        },
        {
          "number": 29,
          "section": "A Closer Reading",
          "q": "What does it mean to love God above all things?",
          "a": "It means that we cherish and adore God more than anything else and gladly devote our lives to Him.",
          "check": {"prompt":"What does it mean to love God above all things?","choices":["To feel close to God whenever we pray or sing hymns in church","To cherish and adore God more than anything else and gladly devote our lives to Him","To love our family and neighbors the way God loves us"],"correctIndex":1}
        },
        {
          "number": 30,
          "section": "A Closer Reading",
          "q": "What does it mean to trust in God above all things?",
          "a": "It means that we rely on God to take care of us and to keep all of His promises to us.",
          "check": {"prompt":"What does it mean to trust in God above all things?","choices":["To believe that God exists even when we cannot see Him","To rely on God to take care of us and to keep all of His promises to us","To trust that our hard work will always be rewarded"],"correctIndex":1}
        },
        {
          "number": 31,
          "section": "A Closer Reading",
          "q": "What does it mean to fear, love, and trust in God above all things?",
          "a": "It means that we look to God first and foremost for our well-being, rather than to\nA. human achievements such as intellect, technology, or medical advances (Genesis 11:1–9);\nB. human goodness or religious devotion (Luke 18:9–14);\nC. money and possessions (Luke 18:18–24);\nD. pleasures such as food, drink, sex, sports, or entertainment (1 Corinthians 6:12–20);\nE. family and friends (Matthew 10:37–39).",
          "check": {"prompt":"According to the answer, where do we look first and foremost for our well-being?","choices":["To our family and friends","To money and possessions","To God"],"correctIndex":2}
        },
        {
          "number": 32,
          "section": "A Closer Reading",
          "q": "What happens when we trust in these things rather than our Creator?",
          "a": "We confuse God the Creator with His creation and thus break all the other commandments as well.",
          "check": {"prompt":"What happens when we trust in these things rather than our Creator?","choices":["We confuse God the Creator with His creation and break all the other commandments as well","We lose the blessings God promised, but the other commandments stay unbroken","We break the First Commandment only, while keeping the rest"],"correctIndex":0}
        },
        {
          "number": 33,
          "section": "A Closer Reading",
          "q": "What is the relationship between the First and the other commandments?",
          "a": "We should fear, love, and trust in God above all things, and therefore gladly seek to keep all of His commandments. When we fear, love, and trust other things more than God, we break all the other commandments as well.",
          "check": {"prompt":"When we fear, love, and trust other things more than God, what happens?","choices":["We break only the commandments about worship","We can still keep the other commandments by being good to our neighbors","We break all the other commandments as well"],"correctIndex":2}
        },
        {
          "number": 34,
          "section": "A Closer Reading",
          "q": "Can anyone keep this commandment to fear, love, and trust in God above all things?",
          "a": "No. Jesus Christ alone perfectly kept this and all of God's commandments for us and in our place. But all who have faith in Him by the power of His Spirit willingly strive to obey these commandments.",
          "check": {"prompt":"Who alone perfectly kept this and all of God's commandments for us and in our place?","choices":["Jesus Christ","Moses, who received the commandments","The faithful people who strive to obey them"],"correctIndex":0}
        },
        {
          "number": 35,
          "section": "Connections and Applications",
          "q": "How do we know there is a God?",
          "a": "Reason, nature, and experience all testify to the existence of God.\nA. We live in a world that we did not make.\nB. All people trust in something to organize their life, seeking meaning and purpose.\nC. The universe and all of life is orderly, governed by laws—the \"laws of nature.\"\nD. Humanity shares many common moral ideas.\nE. Scientific discoveries increase life's deepest mysteries; they do not resolve them.\nThese universal truths and observations are all best explained when we accept that God exists and is the Creator of all things. Yet, they do not tell us about the gracious nature and character of the true God.",
          "check": {"prompt":"According to the answer, what testifies to the existence of God?","choices":["Scripture alone, since nature cannot tell us anything","Reason, nature, and experience","Only the miracles recorded in the Bible"],"correctIndex":1}
        },
        {
          "number": 36,
          "section": "Connections and Applications",
          "q": "Who is the only true God?",
          "a": "The true God reveals Himself in Jesus Christ, crucified and raised from the dead for us. Jesus shows us the Father. The Father and Son give the Holy Spirit, who always points us to Jesus Christ, the Father's only Son. Thus, the only true God is the triune God: Father, Son, and Holy Spirit—three distinct persons in one divine being (the Holy Trinity).",
          "check": {"prompt":"Who is the only true God?","choices":["The triune God: Father, Son, and Holy Spirit","God the Father alone, who sent Jesus as His messenger","Any god that people sincerely worship with their whole heart"],"correctIndex":0}
        },
        {
          "number": 37,
          "section": "Connections and Applications",
          "q": "What are some of God's attributes?",
          "a": "A. God is good (kind, desiring our welfare).\nB. God is gracious (showing undeserved kindness) and merciful (full of compassion).\nC. God is faithful (keeping His promises).\nD. God is spirit (a personal being without a body).\nE. God is eternal (without beginning and end).\nF. God is immutable (His nature, being, and promises do not change).\nG. God is almighty, all-powerful (omnipotent).\nH. God is all-knowing (omniscient).\nI. God is present everywhere (omnipresent).\nJ. God is holy (sinless and hating sin).\nK. God is just (fair and impartial).\nL. God is love.",
          "check": {"prompt":"Which of these is one of God's attributes listed in the answer?","choices":["God is changeable, adapting His promises to each new generation","God is immutable (His nature, being, and promises do not change)","God is distant, rarely involved in the lives of people"],"correctIndex":1}
        },
        {
          "number": 38,
          "section": "Connections and Applications",
          "q": "Read Exodus 20:1–3. Why do the Commandments begin with the words \"I am the Lord your God, who brought you out of the land of Egypt\"?",
          "a": "These words identify Israel's God. He rescued them from Egypt. The same Redeemer who rescued Israel also rescued us from sin and death, sending His Son to die and rise for us. Read John 3:16.",
          "check": {"prompt":"Why do the Commandments begin with \"I am the Lord your God, who brought you out of the land of Egypt\"?","choices":["These words remind Israel of the laws they had to keep in Egypt","These words warn Israel about the gods they worshiped in Egypt","These words identify Israel's God, who rescued them from Egypt"],"correctIndex":2}
        },
        {
          "number": 39,
          "section": "Connections and Applications",
          "q": "Read Exodus 20:4. What are carved (or graven) images?",
          "a": "Carved images include artwork, carvings, or other visual depictions that are worshiped as gods or are believed to have spiritual power.\nNote: Since God has become visible in the flesh of Jesus, Christians may rightly use visual depictions to teach biblical truths.",
          "check": {"prompt":"What are carved (or graven) images?","choices":["Any picture or statue of a person, which Christians are never allowed to make","Artwork, carvings, or other visual depictions that are worshiped as gods or believed to have spiritual power","Decorations made only by people who lived in Egypt"],"correctIndex":1}
        },
        {
          "number": 40,
          "section": "Connections and Applications",
          "q": "Read Exodus 20:5. Why does God make these threats and promises?",
          "a": "God will not tolerate any other gods, for no other \"god\" can give and sustain our life.\nThe Large Catechism reminds us how God seeks to draw us to Himself: \"I, yes, I, will give you enough and help you out of every need. Only do not let your heart cleave to or rest on any other\" (LC I 4).",
          "check": {"prompt":"Why does God make these threats and promises?","choices":["God wants people to be afraid so they will never question His rules","God is testing whether Israel will choose Him over the gods of Egypt","God will not tolerate any other gods, for no other \"god\" can give and sustain our life"],"correctIndex":2}
        },
        {
          "number": 41,
          "section": "Connections and Applications",
          "q": "Do all religions worship the same god?",
          "a": "No. All religions do not worship the same god.\nA. Some religions teach that life includes a spiritual dimension, but they reject the Creator and His salvation in Jesus (for example, Hinduism, Buddhism, Shintoism, and also various folk religions). Read Romans 1:16–25.\nB. Some religions claim to worship the God of Abraham and may even regard the Old Testament as sacred writings, but they reject the triune God by rejecting His salvation in Jesus Christ (for example, Islam and Judaism). Read John 5:19–23, 39–47.\nC. Some religions claim to be Christian and hold the Bible sacred, but reject Scripture's witness that Jesus is the true Son of God, one with the Father, and therefore also deny the doctrine of the Trinity (for example, Mormonism and the Jehovah's Witnesses). Read John 10:22–30.\nD. Some religious practices involve seeking help from supernatural forces rather than God the Creator, who has revealed Himself in Jesus Christ (for example, Wicca or satanic arts such as sorcery, superstitions, spirits of the dead, good-luck charms, psychics, Ouija boards, astrology). Read 1 Samuel 28 and note how Saul disobeyed God.\nE. Some \"religions\" or moral philosophies combine elements of the above, idolize humanity, or simply believe in a generic deity (for example, moralistic therapeutic deism, humanism, certain lodges). They reject God's exclusive revelation of salvation in Jesus Christ alone. Read Psalm 14:1; 53:1.\nF. The one true God reveals Himself as Father, Son, and Holy Spirit. This one true God, in the person of the Son, became flesh in Jesus Christ. There is no other God.",
          "check": {"prompt":"According to the answer, do all religions worship the same god?","choices":["No. All religions do not worship the same god","Yes, all religions worship the same god by different names","Yes, as long as the religion teaches people to be kind"],"correctIndex":0}
        }
      ],
      "cphExplanationRange": [
        24,
        32
      ],
      "centralThought": {
        "title": "The Central Thought",
        "source": "Luther's Small Catechism with Explanation, 2017 CPH (catechism.cph.org)",
        "paragraphs": [
          {
            "text": "All people everywhere are constantly looking for happiness, identity, security, and meaning in life.",
            "core": false
          },
          {
            "text": "Where do people today look to find these things?",
            "core": false
          },
          {
            "text": "Read Luke 12:13--34. Notice the foolishness of the rich man and the reasons Jesus gives for putting our trust in God.",
            "core": false
          },
          {
            "text": "✠ As Christians, we look to the one true God for all that we need. This is the God who created and sustains us, who redeemed us by giving Himself to be crucified for us in the God-man, Jesus, and who sanctifies us through the power of His Holy Spirit. There is no other God.",
            "core": true
          },
          {
            "text": "In what ways does God generously provide me with all that I need for my daily life and my eternal salvation?",
            "core": false
          }
        ]
      },
      "lighterTrackQuestions": [
        24,
        25,
        26,
        27,
        28,
        29,
        30,
        31,
        32,
        33,
        34
      ]
    },
    {
      "id": "cmd-2",
      "weekLabel": "Week of Dec 21 (Piece 2 of 2)",
      "part": "The Ten Commandments",
      "title": "The Second Commandment",
      "text": "You shall not misuse the name of the LORD your God.",
      "meaning": "We should fear and love God so that we do not curse, swear, use satanic arts, lie, or deceive by His name, but call upon it in every trouble, pray, praise, and give thanks.",
      "keyVerse": {
        "ref": "Psalm 50:15 (ESV)",
        "text": "and call upon me in the day of trouble; I will deliver you, and you shall glorify me."
      },
      "prayerStatus": "verified-jeff-screenshot",
      "psalmHymn": "Psalm 135, Hymn (LSB 581, stanza 3)",
      "prayer": "Holy Father, purify our lips from every misuse of Your name by cursing, swearing, superstition, lying, or deception. Open our mouths to reverence Your holy name, calling upon it in every time of trouble, praying for what You promise to give, praising You for Your glory, and giving thanks to You as the giver of every good and perfect gift; this we ask in the name that gives us access to You, the name of Jesus Christ, our Lord. Amen.",
      "textBuildPhrases": [
        "You shall not misuse",
        "the name of the LORD",
        "your God."
      ],
      "meaningBuildPhrases": [
        "We should fear and love God",
        "so that we do not curse, swear,",
        "use satanic arts, lie, or deceive by His name,",
        "but call upon it in every trouble,",
        "pray, praise, and give thanks."
      ],
      "cphExplanationQuestions": [
        {
          "number": 42,
          "section": "A Closer Reading",
          "q": "What is God's name?",
          "a": "God Himself reveals His name to us in Scripture.\nA. In the Old Testament, God reveals His personal name: Yahweh (\"I am\").\nB. In the incarnation, God reveals the fullness of His grace with a new personal name: Jesus, which means \"Yahweh saves.\" Christians also confess, \"Jesus is Lord,\" meaning Jesus is Yahweh in human flesh.\nNote: In confessing Jesus Christ as Lord, we confess that Jesus is Yahweh, namely, the one true God, the God of the Old and New Testaments, come in our human flesh. See also Romans 10:13, as it quotes Joel 2:32.",
          "check": {"prompt":"Who reveals God's name to us?","choices":["The prophets invented God's name so people could pray","The people of Israel chose a name for God","God Himself reveals His name to us in Scripture"],"correctIndex":2}
        },
        {
          "number": 43,
          "section": "A Closer Reading",
          "q": "For what purpose did God reveal His name to us?",
          "a": "God gave us His name so that we might\nA. know who created and redeemed us;\nB. call upon Him personally as children do a father;\nC. proclaim His name among all peoples.",
          "check": {"prompt":"For what purpose did God reveal His name to us?","choices":["So that we might know who created and redeemed us, call upon Him, and proclaim His name","So that we would have a secret word to use in worship","So that Israel could keep His name hidden from other nations"],"correctIndex":0}
        },
        {
          "number": 44,
          "section": "A Closer Reading",
          "q": "How do we fear and love God in keeping the Second Commandment?",
          "a": "First, we fear and love God by not using His name\nA. to swear thoughtlessly or meaninglessly (in vain) or as a \"curse\" word;\nB. to try to manipulate God for our purposes in sorcery, as a magic charm, or to curse others;\nC. to lie to others or deceive them by speaking or teaching falsely about God.\nSecond, we fear and love God by using His name to\nA. seek from Him all good things for ourselves and others;\nB. call upon Him in times of trouble;\nC. acknowledge in thanks and praise that all good things have come from Him alone;\nD. speak and teach truthfully about God in accordance with His Word.",
          "check": {"prompt":"According to the answer, how do we use God's name to fear and love Him?","choices":["To swear oaths loudly so that others know we are serious","To call upon Him in times of trouble and to seek from Him all good things","To use it only in church and never in everyday life"],"correctIndex":1}
        },
        {
          "number": 45,
          "section": "Connections and Applications",
          "q": "What \"names\" does God have in the Bible?",
          "a": "The Bible refers to God by various titles (such as God, the Almighty, the Lord, Father, Immanuel, the Most High, Son of God, Jesus Christ, and Holy Spirit). The New Testament also reveals that God is rightly named as the Father, the Son, and the Holy Spirit (see Matthew 28:19, where name is singular). When we pray in Jesus' name, we are calling upon the God who made all things (read John 14:13–14). This commandment applies to our use of all such terms.\nNote: In the Old Testament, God primarily used His personal name—Yahweh. (\"Jehovah\" is a misrepresentation of Yahweh.) By New Testament times, the name Yahweh was no longer spoken aloud. When the Bible was read, the word Adonai (\"Lord\") was substituted for Yahweh. This tradition continues in English Bibles that substitute \"Lord\" (with small capitals) for the name Yahweh.",
          "check": {"prompt":"How does the Bible refer to God?","choices":["By various titles, such as God, the Almighty, the Lord, and Father","By only one title, which is never changed","By names that people made up for Him over time"],"correctIndex":0}
        },
        {
          "number": 46,
          "section": "Connections and Applications",
          "q": "What does God say about vulgar or coarse language?",
          "a": "God calls His people to use wholesome speech (see also the Sixth and Eighth Commandments).",
          "check": {"prompt":"What does God say about vulgar or coarse language?","choices":["God says nothing about our speech outside of worship","God calls His people to use wholesome speech","God allows coarse language as long as it is not directed at Him"],"correctIndex":1}
        },
        {
          "number": 47,
          "section": "Connections and Applications",
          "q": "Does God forbid us to swear oaths in His name?",
          "a": "We are to speak the truth at all times in our daily life and discourse (Ephesians 4:25), without having to \"swear\" by God's name (or by anything else). Jesus says, \"Let what you say be simply 'Yes' or 'No'; anything more than this comes from evil\" (Matthew 5:37).\nA. Swearing by God's name is wrong whenever it is done falsely, thoughtlessly, in order to boast, or in any other sinful, uncertain, trivial matter.\nB. An oath sometimes honors and glorifies God or serves our neighbor. Examples include swearing to tell the truth in court or marriage vows, where we assure our neighbor that we are accountable to God to tell the truth and keep our promises.\nNote: Jephthah swore thoughtlessly and sinfully (Judges 11:30–40). Jesus testified under oath that He was the Messiah (Mark 14:60–62). Paul called on God to witness the truthfulness of his testimony (Romans 1:9; 2 Corinthians 1:23; and Galatians 1:20).",
          "check": {"prompt":"According to the answer, how are we to speak the truth?","choices":["Only when we are under oath in court","Only when someone asks us to swear by God's name","At all times in our daily life and discourse, without having to \"swear\" by God's name"],"correctIndex":2}
        }
      ],
      "cphExplanationRange": [
        33,
        42
      ],
      "centralThought": {
        "title": "The Central Thought",
        "source": "Luther's Small Catechism with Explanation, 2017 CPH (catechism.cph.org)",
        "paragraphs": [
          {
            "text": "When we trust God with our hearts, we use our lips to call upon Him as our Creator and Redeemer.",
            "core": false
          },
          {
            "text": "How is God's name used today? How does this reflect and affect the way people think about God?",
            "core": false
          },
          {
            "text": "Read Luke 1:39--56. What inspired Mary to praise God's name?",
            "core": false
          },
          {
            "text": "✠ As Christians, we treasure and honor God's name with our prayers, praise, and witness.",
            "core": true
          },
          {
            "text": "How can I show that God is my Creator and Redeemer by the way I speak and in my daily conversations with others?",
            "core": false
          }
        ]
      },
      "lighterTrackQuestions": [
        42,
        43,
        44,
        46
      ]
    },
    {
      "id": "cmd-3",
      "weekLabel": "Week of Jan 4 (Piece 1 of 2)",
      "part": "The Ten Commandments",
      "title": "The Third Commandment",
      "text": "Remember the Sabbath day by keeping it holy.",
      "meaning": "We should fear and love God so that we do not despise preaching and His Word, but hold it sacred and gladly hear and learn it.",
      "keyVerse": {
        "ref": "Luke 11:28 (ESV)",
        "text": "But he said, \"Blessed rather are those who hear the word of God and keep it!\""
      },
      "prayerStatus": "verified-jeff-screenshot",
      "psalmHymn": "Psalm 119:89–96, Hymn (LSB 581, stanza 4)",
      "prayer": "We thank You, kind Father, that You give us time to hear Your Holy Word. Grant that fearing and loving You, we may set aside our work to receive Your Son's words, which are spirit and life, and so, refreshed and renewed by the preaching of Your Gospel, we might live in the peace and quietness that come through faith alone; we ask it for the sake of Jesus Christ, our Lord. Amen.",
      "textBuildPhrases": [
        "Remember the Sabbath day",
        "by keeping it holy."
      ],
      "meaningBuildPhrases": [
        "We should fear and love God",
        "so that we do not despise preaching and His Word,",
        "but hold it sacred",
        "and gladly hear and learn it."
      ],
      "cphExplanationQuestions": [],
      "cphExplanationRange": [
        43,
        49
      ],
      "centralThought": {
        "title": "The Central Thought",
        "source": "Luther's Small Catechism with Explanation, 2017 CPH (catechism.cph.org)",
        "paragraphs": [
          {
            "text": "God invites us to rest, reflect on His Word, and receive His forgiveness in order to strengthen our faith in Him.",
            "core": false
          },
          {
            "text": "When people today set aside time for rest, how do they spend that time?",
            "core": false
          },
          {
            "text": "Read Luke 10:38--42. Why does Jesus commend Mary and not hardworking Martha?",
            "core": false
          },
          {
            "text": "✠ As Christians, God's Word leads us to delight in His wondrous works of creation and redemption.",
            "core": true
          },
          {
            "text": "How does God's Word open our eyes to see all of His good works?",
            "core": false
          }
        ]
      },
      "lighterTrackQuestions": []
    },
    {
      "id": "cmd-4",
      "weekLabel": "Week of Jan 4 (Piece 2 of 2)",
      "part": "The Ten Commandments",
      "title": "The Fourth Commandment",
      "text": "Honor your father and your mother.",
      "meaning": "We should fear and love God so that we do not despise or anger our parents and other authorities, but honor them, serve and obey them, love and cherish them.",
      "keyVerse": {
        "ref": "Colossians 3:23 (ESV)",
        "text": "Whatever you do, work heartily, as for the Lord and not for men,"
      },
      "prayerStatus": "verified-jeff-screenshot",
      "psalmHymn": "Psalm 127, Hymn (LSB 581, stanza 5)",
      "prayer": "Heavenly Father, from whom all fatherhood on earth is given: give unto us gratitude for the gifts of parents and others in authority and the humility to serve, obey, love, and cherish them as they fulfill the duties and responsibilities You have assigned to them in this life; through Your Son, Jesus Christ, our Lord. Amen.",
      "textBuildPhrases": [
        "Honor your father",
        "and your mother."
      ],
      "meaningBuildPhrases": [
        "We should fear and love God",
        "so that we do not despise or anger",
        "our parents and other authorities,",
        "but honor them, serve and obey them,",
        "love and cherish them."
      ],
      "cphExplanationQuestions": [],
      "cphExplanationRange": [
        50,
        58
      ],
      "centralThought": {
        "title": "The Central Thought",
        "source": "Luther's Small Catechism with Explanation, 2017 CPH (catechism.cph.org)",
        "paragraphs": [
          {
            "text": "God gives parents a unique task that serves the well-being of all society.",
            "core": false
          },
          {
            "text": "What makes parents unique among all other people in our lives?",
            "core": false
          },
          {
            "text": "Read John 19:25--27. Note how Jesus honored His mother as He was dying.",
            "core": false
          },
          {
            "text": "✠ As Christians, we give parents special honor as God's representatives on earth---gifts of God through whom He gave us the gift of life.",
            "core": true
          },
          {
            "text": "How can I show that I honor and cherish my parents as gifts of God and as His representatives on earth?",
            "core": false
          }
        ]
      },
      "lighterTrackQuestions": []
    }
  ],
  "dailyPrayers": [
    {
      "id": "morning-prayer",
      "title": "Luther's Morning Prayer",
      "text": "I thank You, my heavenly Father, through Jesus Christ, Your dear Son, that You have kept me this night from all harm and danger; and I pray that You would keep me this day also from sin and every evil, that all my doings and life may please You. For into Your hands I commend myself, my body and soul, and all things. Let Your holy angel be with me, that the evil foe may have no power over me. Amen."
    },
    {
      "id": "evening-prayer",
      "title": "Luther's Evening Prayer",
      "text": "I thank You, my heavenly Father, through Jesus Christ, Your dear Son, that You have graciously kept me this day; and I pray that You would forgive me all my sins where I have done wrong, and graciously keep me this night. For into Your hands I commend myself, my body and soul, and all things. Let Your holy angel be with me, that the evil foe may have no power over me. Amen."
    },
    {
      "id": "meal-blessing",
      "title": "Asking a Blessing (Before Meals)",
      "text": "Lord God, heavenly Father, bless us and these Your gifts which we receive from Your bountiful goodness, through Jesus Christ, our Lord. Amen."
    }
  ],
  "scriptureMemory": {
    "passageTitle": "Psalm 23 (ESV)",
    "scheduleNote": "Dec 21–25: Verses 1–3 · Dec 28–Jan 3: Review · Jan 4–8: Verses 4–6 (then Isaiah 52:13–53:12)",
    "verses": [
      {
        "v": 1,
        "week": "dec21",
        "text": "The LORD is my shepherd; I shall not want."
      },
      {
        "v": 2,
        "week": "dec21",
        "text": "He makes me lie down in green pastures. He leads me beside still waters."
      },
      {
        "v": 3,
        "week": "dec21",
        "text": "He restores my soul. He leads me in paths of righteousness for his name's sake."
      },
      {
        "v": 4,
        "week": "jan04",
        "text": "Even though I walk through the valley of the shadow of death, I will fear no evil, for you are with me; your rod and your staff, they comfort me."
      },
      {
        "v": 5,
        "week": "jan04",
        "text": "You prepare a table before me in the presence of my enemies; you anoint my head with oil; my cup overflows."
      },
      {
        "v": 6,
        "week": "jan04",
        "text": "Surely goodness and mercy shall follow me all the days of my life, and I shall dwell in the house of the LORD forever."
      }
    ]
  },
  "faithConnections": {
    "learn": {
      "Science": {
        "note": "Order in creation—from stars to living creatures—reflects the wisdom of the Creator who still upholds all things.",
        "verse": "\"The heavens declare the glory of God, and the sky above proclaims his handiwork.\" — Psalm 19:1 (ESV)"
      },
      "Mathematics": {
        "note": "Because God is a God of truth and order, numbers and patterns hold together reliably when we work carefully.",
        "verse": "\"Whatever you do, work heartily, as for the Lord and not for men,\" — Colossians 3:23 (ESV)"
      },
      "History & Geography": {
        "note": "Every land, nation, and season of history belongs to the Lord who rules over all the earth.",
        "verse": "\"The earth is the LORD's and the fullness thereof, the world and those who dwell therein,\" — Psalm 24:1 (ESV)"
      },
      "Language Arts": {
        "note": "Clear words are a gift from God, who speaks to us plainly in His Word and calls us to speak truthfully to our neighbor.",
        "verse": "\"Whatever you do, work heartily, as for the Lord and not for men,\" — Colossians 3:23 (ESV)"
      }
    },
    "review": {
      "note": "Steady, honest practice is part of our daily vocation—serving God and our neighbor with the minds He has given us.",
      "verse": "\"Whatever you do, work heartily, as for the Lord and not for men,\" — Colossians 3:23 (ESV)"
    }
  },
  "explanationSchedule": {
    "note": "Week of Dec 21–25 (break launch): 1st Commandment Mon–Wed (Dec 21–23), 2nd Commandment Thu–Fri (Dec 24–25). Week of Jan 4: 3rd Commandment Mon–Wed, 4th Commandment Thu–Fri (same pattern; Q&A to be supplied). Dec 28–Jan 3: review week.",
    "weeks": {
      "2026-12-21": {
        "cmd-1": [
          "2026-12-21",
          "2026-12-22",
          "2026-12-23"
        ],
        "cmd-2": [
          "2026-12-24",
          "2026-12-25"
        ]
      },
      "2027-01-04": {
        "cmd-3": [
          "2027-01-04",
          "2027-01-05",
          "2027-01-06"
        ],
        "cmd-4": [
          "2027-01-07",
          "2027-01-08"
        ]
      }
    },
    "tracks": {
      "lighter": [
        "madison",
        "silas"
      ],
      "full": [
        "isaiah",
        "jordyn",
        "jasmine"
      ]
    }
  }
};
