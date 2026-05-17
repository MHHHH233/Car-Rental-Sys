package com.bouzicars.dao;

import com.bouzicars.entity.Contact;

public interface ContactDao {
    Contact save(Contact contact);
    java.util.List<Contact> findAll();
    boolean delete(int id);
}
