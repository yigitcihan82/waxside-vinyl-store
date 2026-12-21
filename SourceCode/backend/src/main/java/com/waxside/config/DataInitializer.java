package com.waxside.config;

import com.waxside.entity.*;
import com.waxside.repository.OrderRepository;
import com.waxside.repository.ProductRepository;
import com.waxside.repository.QuestionRepository;
import com.waxside.repository.UserRepository;
import com.waxside.service.OrderService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

/**
 * Seeds demo data on startup. Every block only runs when its table is empty,
 * so restarting the app never duplicates rows or overwrites admin changes.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository users;
    private final ProductRepository products;
    private final OrderRepository orders;
    private final QuestionRepository questions;
    private final PasswordEncoder encoder;

    public DataInitializer(UserRepository users, ProductRepository products, OrderRepository orders,
                           QuestionRepository questions, PasswordEncoder encoder) {
        this.users = users;
        this.products = products;
        this.orders = orders;
        this.questions = questions;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (users.count() == 0) {
            users.save(new User("WaxSide Admin", "admin@waxside.com", encoder.encode("Admin123!"), Role.ADMIN));
            users.save(new User("Demo Listener", "demo@waxside.com", encoder.encode("User123!"), Role.USER));
            log.info("Seeded users: admin@waxside.com / demo@waxside.com");
        }
        if (products.count() == 0) {
            seedProducts();
            log.info("Seeded {} records", products.count());
        }
        User demo = users.findByEmailIgnoreCase("demo@waxside.com").orElse(null);
        Map<String, Product> byTitle = new HashMap<>();
        products.findAll().forEach(p -> byTitle.put(p.getTitle(), p));

        if (demo != null && orders.count() == 0) {
            seedOrders(demo, byTitle);
        }
        if (demo != null && questions.count() == 0) {
            seedQuestions(demo, byTitle);
        }
    }

    // ------------------------------------------------------------------ products

    private void seedProducts() {
        product("Travis Scott", "UTOPIA", Genre.RAP, "44.99", 3, 2023, "2LP", "Mint / Sealed", "33 RPM",
                "WX-RP-001", "travis-scott-utopia.jpg",
                "Travis Scott's long-awaited fourth album: dark, maximal production and psychedelic left turns. Gatefold double LP.",
                t("Hyaena", "3:42"), t("Thank God", "3:04"), t("Modern Jam", "4:14"), t("My Eyes", "4:11"),
                t("God's Country", "2:09"), t("Sirens", "3:24"), t("Meltdown", "4:06"), t("FE!N", "3:11"));

        product("Kendrick Lamar", "DAMN.", Genre.RAP, "34.99", 14, 2017, "2LP", "Mint / Sealed", "33 RPM",
                "WX-RP-002", "kendrick-lamar-damn.jpg",
                "Pulitzer Prize-winning album. Tight, cinematic and full of replay value - a crate essential.",
                t("BLOOD.", "1:58"), t("DNA.", "3:05"), t("YAH.", "2:40"), t("ELEMENT.", "3:28"),
                t("FEEL.", "3:34"), t("LOYALTY.", "3:47"), t("HUMBLE.", "2:57"), t("LOVE.", "3:33"));

        product("Don Toliver", "Hardstone Psycho", Genre.RAP, "36.99", 4, 2024, "Limited Color", "Mint / Sealed",
                "33 RPM", "WX-RP-003", "don-toliver-hardstone-psycho.jpg",
                "Biker-rock energy meets melodic Houston rap. Limited colour pressing.",
                t("Brother Stone", null), t("Bandit", null), t("Tore Up", null), t("Kryptonite", null),
                t("4X4", null));

        product("Metro Boomin", "Heroes & Villains", Genre.RAP, "39.99", 9, 2022, "2LP", "Mint / Sealed", "33 RPM",
                "WX-RP-004", "metro-boomin-heroes-and-villains.jpg",
                "A producer's album with a blockbuster guest list and a cinematic villain-arc concept.",
                t("On Time", null), t("Superhero (Heroes & Villains)", "3:02"), t("Too Many Nights", "3:20"),
                t("Raindrops (Insane)", null), t("Umbrella", null), t("Trance", "3:14"), t("Creepin'", "3:41"),
                t("Niagara Falls", null));

        product("J. Cole", "2014 Forest Hills Drive", Genre.RAP, "32.99", 12, 2014, "2LP", "Mint / Sealed",
                "33 RPM", "WX-RP-005", "j-cole-2014-forest-hills-drive.jpg",
                "A coming-of-age record named after Cole's childhood home. Famously went platinum with no features.",
                t("Intro", null), t("January 28th", null), t("Wet Dreamz", "3:59"), t("03' Adolescence", null),
                t("A Tale of 2 Citiez", null), t("Fire Squad", null), t("G.O.M.D.", null),
                t("No Role Modelz", "4:52"), t("Apparently", "4:53"), t("Love Yourz", "3:31"));

        product("Drake", "Nothing Was the Same", Genre.RAP, "37.99", 7, 2013, "2LP Deluxe", "Near Mint / Used",
                "33 RPM", "WX-RP-006", "drake-nothing-was-the-same.jpg",
                "Toronto at night. Second-hand copy, vinyl plays clean, light shelf wear on the sleeve.",
                t("Tuscan Leather", null), t("Furthest Thing", null), t("Started from the Bottom", "2:54"),
                t("Wu-Tang Forever", null), t("Own It", null), t("Worst Behavior", null),
                t("Hold On, We're Going Home", "3:47"), t("Too Much", null));

        product("SZA", "SOS", Genre.RNB, "42.99", 2, 2022, "2LP", "Mint / Sealed", "33 RPM",
                "WX-RB-007", "sza-sos.jpg",
                "Genre-hopping R&B epic: vulnerable, petty and brilliant. One of the decade's defining records.",
                t("SOS", null), t("Kill Bill", "2:33"), t("Seek & Destroy", null), t("Low", null),
                t("Love Language", null), t("Blind", null), t("Snooze", "3:21"), t("Nobody Gets Me", "3:00"),
                t("Good Days", "4:39"));

        product("Frank Ocean", "Blonde", Genre.RNB, "89.99", 1, 2016, "Limited Color", "Near Mint / Used",
                "33 RPM", "WX-RB-008", "frank-ocean-blonde.jpg",
                "The grail. Minimal, intimate and endlessly replayable. Collector copy, checked and cleaned.",
                t("Nikes", "5:14"), t("Ivy", "4:09"), t("Pink + White", "3:04"), t("Solo", "4:17"),
                t("Self Control", "4:09"), t("Nights", "5:07"), t("White Ferrari", "4:08"),
                t("Seigfried", "5:34"), t("Godspeed", "2:57"));

        product("The Weeknd", "After Hours", Genre.RNB, "38.99", 6, 2020, "Limited Color", "Mint / Sealed",
                "33 RPM", "WX-RB-009", "the-weeknd-after-hours.jpg",
                "Neon-soaked synth-pop and R&B, home of Blinding Lights. Limited red pressing.",
                t("Alone Again", null), t("Too Late", null), t("Hardest to Love", null), t("Heartless", "3:18"),
                t("Faith", null), t("Blinding Lights", "3:20"), t("In Your Eyes", "3:57"),
                t("Save Your Tears", "3:35"), t("After Hours", "6:01"));

        product("Brent Faiyaz", "Wasteland", Genre.RNB, "35.99", 8, 2022, "2LP", "Mint / Sealed", "33 RPM",
                "WX-RB-010", "brent-faiyaz-wasteland.jpg",
                "Moody, independent R&B with a cinematic story running between the songs.",
                t("Loose Change", null), t("Price of Fame", null), t("Rehab (Winter in Paris)", null),
                t("Dead Man Walking", null), t("Wasting Time", null), t("All Mine", null), t("Gravity", null));

        // Stock 0 on purpose: demonstrates the "SOLD OUT" state.
        product("Young Thug", "JEFFERY", Genre.RAP, "39.99", 0, 2016, "LP", "Mint / Sealed", "33 RPM",
                "WX-RP-011", "young-thug-jeffery.jpg",
                "Young Thug's 2016 project where almost every track is named after one of his idols. Melodic, playful and unpredictable.",
                t("Wyclef Jean", null), t("Floyd Mayweather", null), t("Swizz Beatz", null), t("Future Swag", null),
                t("RiRi", null), t("Guwop", null), t("Harambe", null), t("Webbie", null), t("Kanye West", null),
                t("Pick Up the Phone", null));
    }

    private void product(String artist, String title, Genre genre, String price, int stock, int year,
                         String pressing, String condition, String rpm, String catalog, String image,
                         String description, Track... tracks) {
        Product p = new Product();
        p.setArtist(artist);
        p.setTitle(title);
        p.setGenre(genre);
        p.setPrice(new BigDecimal(price));
        p.setStock(stock);
        p.setReleaseYear(year);
        p.setPressing(pressing);
        p.setConditionGrade(condition);
        p.setRpm(rpm);
        p.setCatalogNumber(catalog);
        p.setImageUrl("/images/albums/" + image); // served by the React app from public/images/albums
        p.setDescription(description);
        p.setTracklist(new ArrayList<>(Arrays.asList(tracks)));
        products.save(p);
    }

    private static Track t(String title, String duration) {
        return new Track(title, duration);
    }

    // ------------------------------------------------------------------ orders & questions

    private void seedOrders(User demo, Map<String, Product> p) {
        order(demo, LocalDateTime.now().minusDays(46).withHour(19).withMinute(12), OrderStatus.DELIVERED,
                "Bagdat Cd. 112, Kadikoy, Istanbul",
                line(p.get("DAMN."), 1), line(p.get("2014 Forest Hills Drive"), 1));
        order(demo, LocalDateTime.now().minusDays(9).withHour(14).withMinute(37), OrderStatus.SHIPPED,
                "Bagdat Cd. 112, Kadikoy, Istanbul",
                line(p.get("After Hours"), 1), line(p.get("Heroes & Villains"), 2));
        log.info("Seeded 2 demo orders");
    }

    private void order(User user, LocalDateTime when, OrderStatus status, String address, OrderItem... items) {
        Order o = new Order();
        o.setUser(user);
        o.setOrderNumber(OrderService.newOrderNumber());
        o.setCreatedAt(when);
        o.setStatus(status);
        o.setShippingAddress(address);
        BigDecimal total = BigDecimal.ZERO;
        for (OrderItem item : items) {
            if (item == null) continue;
            o.addItem(item);
            total = total.add(item.getLineTotal());
        }
        o.setTotalAmount(total);
        orders.save(o);
    }

    private static OrderItem line(Product product, int qty) {
        return product == null ? null : new OrderItem(product, qty);
    }

    private void seedQuestions(User demo, Map<String, Product> p) {
        User admin = users.findByEmailIgnoreCase("admin@waxside.com").orElse(null);

        Product utopia = p.get("UTOPIA");
        if (utopia != null) {
            Question answered = new Question();
            answered.setProduct(utopia);
            answered.setUser(demo);
            answered.setQuestionText("Is this the standard black vinyl or a coloured variant? Does it come with the gatefold?");
            answered.setCreatedAt(LocalDateTime.now().minusDays(5));
            answered.setAnswerText("Standard black 2LP in a gatefold sleeve, factory sealed. We ship it in a rigid mailer with corner protectors.");
            answered.setAnsweredBy(admin);
            answered.setAnsweredAt(LocalDateTime.now().minusDays(4));
            questions.save(answered);
        }
        Product blonde = p.get("Blonde");
        if (blonde != null) {
            Question q = new Question();
            q.setProduct(blonde);
            q.setUser(demo);
            q.setQuestionText("Is this an original pressing? Any scratches or warping on the discs?");
            q.setCreatedAt(LocalDateTime.now().minusDays(2));
            questions.save(q);
        }
        Product sos = p.get("SOS");
        if (sos != null) {
            Question q = new Question();
            q.setProduct(sos);
            q.setUser(demo);
            q.setQuestionText("Will you restock SOS soon? I'd like to buy two copies as a gift.");
            q.setCreatedAt(LocalDateTime.now().minusHours(20));
            questions.save(q);
        }
        log.info("Seeded product questions");
    }
}
